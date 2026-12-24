import {
  lstatSync,
  mkdtempSync,
  renameSync,
  rmdirSync,
  unlinkSync,
} from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { storage } from "../privacy/storage.ts";
import { digest } from "../projects/identity.ts";
import { reservationTimeout } from "../projects/reservation-timeout.ts";
import { queueDurability } from "./desktop-durability.ts";
import type { JournalPair } from "./lesson-journals.ts";
import { existingFile, storeFile } from "./file.ts";
import { physicalFiles } from "./proposal-roster.ts";
import { checkDesktop, initializeDesktop } from "./desktop-layout.ts";

export const queueName = digest("private-unassigned-desktop-v1");

export function queueExists(directory: string) {
  return !!lstatSync(join(directory, "Unassigned"), { throwIfNoEntry: false });
}

export function localPair(path: string, project?: string) {
  const a = lstatSync(path, { bigint: true });
  if (
    process.platform === "darwin" &&
    a.dev !== lstatSync("/System/Volumes/Data", { bigint: true }).dev
  )
    throw Error("Unsupported volume");
  if (project) {
    const b = lstatSync(project, { bigint: true });
    if (a.dev !== b.dev || a.ino === b.ino)
      throw Error("Different volume or same file");
  }
}

// Bind both physical objects before the private directory is renamed.
function identity(directory: string, home: string, file: string) {
  const keys = [home, file].map((path) => {
    const { dev, ino, birthtimeNs } = lstatSync(path, { bigint: true });
    return [String(dev), String(ino), String(birthtimeNs)];
  });
  return digest(JSON.stringify([physicalFiles(directory), ...keys]));
}

// Publish only a fully closed, initialized queue. An interrupted first run
// can leave an unpublished staging database, never a live empty file.
// Concurrent publishers cannot replace a populated directory on POSIX.
function publish(directory: string, home: string) {
  const temp = mkdtempSync(join(directory, ".desktop-"));
  const target = storeFile(temp, queueName, true);
  if (!target.fresh) throw Error("Unexpected store");
  const location = identity(directory, temp, target.file);
  const db = new DatabaseSync(existingFile(target.file));
  try {
    target.verify();
    queueDurability(db);
    initializeDesktop(db, location);
    checkDesktop(db, location);
  } finally {
    db.close();
  }
  target.verify();
  if (identity(directory, temp, target.file) !== location)
    throw Error("Local inbox changed");
  try {
    renameSync(temp, home);
  } catch (error) {
    if (
      !["ENOTEMPTY", "EEXIST"].includes(
        (error as NodeJS.ErrnoException).code ?? "",
      )
    )
      throw error;
    target.verify();
    unlinkSync(target.file);
    rmdirSync(temp);
  }
}

export function queueFile(
  directory: string,
  create = false,
  pair?: JournalPair,
) {
  if (storage(directory, create) !== directory)
    throw Error("Invalid directory");
  localPair(directory);
  const home = join(directory, "Unassigned");
  if (create && !lstatSync(home, { throwIfNoEntry: false }))
    publish(directory, home);
  if (storage(home) !== home) throw Error("Invalid inbox");
  const target = storeFile(home, queueName, false, undefined, pair ?? "queue");
  const { file } = target;
  const location = identity(directory, home, file);
  const verify = () => {
    target.verify();
    localPair(file);
    if (
      storage(directory) !== directory ||
      storage(home) !== home ||
      identity(directory, home, file) !== location
    )
      throw Error("Local inbox changed");
  };
  verify();
  return { file, location, verify };
}

export type Queue = ReturnType<typeof checkDesktop> & {
  db: DatabaseSync;
  file: string;
  location: string;
  verify: () => void;
};

type Options = {
  create?: boolean;
  readOnly?: boolean;
  deadline?: number;
  beforeCommit?: (q: Queue) => void;
};

export function withQueue<T>(
  directory: string,
  options: Options,
  body: (q: Queue) => T,
) {
  const { deadline, create = false, readOnly = false, beforeCommit } = options;
  const { file, location, verify } = queueFile(directory, create);
  const db = new DatabaseSync(readOnly ? file : existingFile(file), {
    readOnly,
    timeout: reservationTimeout(deadline, 1500),
  });
  try {
    const wait = () => {
      if (deadline !== undefined)
        db.exec("PRAGMA busy_timeout=" + reservationTimeout(deadline, 1500));
    };
    verify();
    queueDurability(db);
    wait();
    if (readOnly) db.exec("PRAGMA query_only=ON; BEGIN");
    else {
      db.exec("BEGIN IMMEDIATE");
      if (deadline !== undefined) db.exec("PRAGMA busy_timeout=0");
    }
    const state = checkDesktop(db, location);
    verify();
    reservationTimeout(deadline);
    const q = { ...state, db, file, location, verify };
    const result = body(q);
    verify();
    reservationTimeout(deadline);
    beforeCommit?.(q);
    wait();
    db.exec("COMMIT");
    return result;
  } finally {
    db.close();
  }
}
