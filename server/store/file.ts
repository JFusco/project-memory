import { closeSync, fstatSync, lstatSync, openSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import {
  checkReference,
  journalRecovery,
  type JournalContext,
} from "./lesson-journals.ts";
import { digest } from "../projects/identity.ts";
import { owned, storage } from "../privacy/storage.ts";

export function physicalFiles(...paths: string[]) {
  return digest(
    JSON.stringify(
      paths.map((path) => {
        const { dev, ino, birthtimeNs } = lstatSync(path, { bigint: true });
        return [path, String(dev), String(ino), String(birthtimeNs)];
      }),
    ),
  );
}

// SQLite's default writable open could silently recreate a vanished file.
export const existingFile = (path: string) =>
  pathToFileURL(path).href + "?mode=rw";

const stat = (path: string) => lstatSync(path, { throwIfNoEntry: false });

function checkSidecars(
  file: string,
  fresh: boolean,
  opening: boolean,
  context?: JournalContext,
) {
  // This store uses rollback journals. Only SQLite may recover a journal
  // belonging to an existing database. Never adopt an orphan on creation.
  for (const suffix of ["-wal", "-shm", "-journal"]) {
    const path = file + suffix;
    if (!stat(path)) continue;
    if (fresh || suffix !== "-journal") throw Error("Conflicting store files");
    try {
      owned(path, "file");
    } catch (error) {
      if (error instanceof Error && error.message === "Unsafe storage")
        throw journalRecovery(error.message);
      throw error;
    }
    if (opening) checkReference(file, context);
  }
}

export function storeFile(
  home: string,
  id: string,
  create: boolean,
  expected?: () => void,
  context?: JournalContext,
) {
  if (!/^[a-f0-9]{64}$/.test(id)) throw Error("Unknown project");
  const file = join(storage(home, create), id + ".sqlite");
  let original = stat(file);
  const fresh = !original && create;
  if (original?.size === 0) throw Error("Incompatible store");
  if (fresh) {
    checkSidecars(file, true, true);
    const fd = openSync(file, "wx", 0o600);
    try {
      original = fstatSync(fd);
    } finally {
      closeSync(fd);
    }
  }
  function verify(beforeOpen = false) {
    owned(file, "file");
    const current = lstatSync(file);
    if (
      !original ||
      current.dev !== original.dev ||
      current.ino !== original.ino
    )
      throw Error("Store changed");
    // BEGIN IMMEDIATE can create its own journal on a fresh file.
    checkSidecars(file, fresh && beforeOpen, beforeOpen, context);
    expected?.();
  }
  verify(true);
  return { file, fresh, verify };
}
