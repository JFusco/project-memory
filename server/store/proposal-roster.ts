import { lstatSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { storage } from "../privacy/storage.ts";
import { digest } from "../projects/identity.ts";
import { reservationTimeout } from "../projects/reservation-timeout.ts";
import { storeFile } from "./file.ts";

const name = digest("private-proposal-roster-v1");
const schema =
  "CREATE TABLE roster(id INTEGER PRIMARY KEY CHECK(id=1), body TEXT NOT NULL, checksum TEXT NOT NULL) STRICT";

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

export type RosterLock = {
  body: string;
  verify: () => void;
  publish: (body: string) => void;
};

// Always reserve the installation before the project. A durable denial can
// release this lock early, while the project reservation still excludes writes.
export function withRoster<T>(
  directory: string,
  create: boolean,
  run: (lock: RosterLock) => T,
  deadline?: number,
) {
  if (storage(directory, create) !== directory) throw Error("Unsafe location");
  const path = join(directory, name + ".sqlite");
  if (!create && !lstatSync(path, { throwIfNoEntry: false })) {
    return run({
      body: "[]",
      verify() {
        if (lstatSync(path, { throwIfNoEntry: false }))
          throw Error("Roster changed");
      },
      publish() {
        throw Error("Roster unavailable");
      },
    });
  }
  const target = storeFile(directory, name, create);
  const identity = physicalFiles(directory, path);
  const verify = () => {
    target.verify();
    if (
      storage(directory) !== directory ||
      physicalFiles(directory, path) !== identity
    )
      throw Error("Roster changed");
  };
  const checksum = (text: string) => digest(JSON.stringify([identity, text]));
  const db = new DatabaseSync(path, {
    timeout: deadline === undefined ? 1500 : 0,
  });
  try {
    db.exec(
      "PRAGMA trusted_schema=OFF; PRAGMA temp_store=MEMORY; PRAGMA synchronous=EXTRA; PRAGMA fullfsync=ON; PRAGMA secure_delete=ON",
    );
    if (deadline === undefined) db.exec("BEGIN IMMEDIATE");
    else {
      const wait = reservationTimeout(deadline, 1500);
      db.exec(
        `PRAGMA busy_timeout=${wait}; BEGIN IMMEDIATE; PRAGMA busy_timeout=0`,
      );
      reservationTimeout(deadline);
    }
    verify();
    function checkDurability() {
      if (
        db.prepare("PRAGMA journal_mode").get()?.journal_mode !== "delete" ||
        db.prepare("PRAGMA synchronous").get()?.synchronous !== 3 ||
        db.prepare("PRAGMA fullfsync").get()?.fullfsync !== 1
      )
        throw Error("Roster unavailable");
    }
    checkDurability();
    if (target.fresh) {
      db.exec(schema);
      db.prepare("INSERT INTO roster VALUES(1,?,?)").run("[]", checksum("[]"));
      verify();
      db.exec("COMMIT; BEGIN IMMEDIATE");
      verify();
      checkDurability();
    }
    const body = rosterBody(db, checksum);
    const result = run({
      body,
      verify,
      publish(next) {
        verify();
        if (!create || !db.isTransaction) throw Error("Invalid write");
        const result = db
          .prepare("UPDATE roster SET body=?, checksum=? WHERE id=1")
          .run(next, checksum(next));
        if (result.changes !== 1) throw Error("Roster unavailable");
        verify();
        db.exec("COMMIT");
      },
    });
    verify();
    return result;
  } finally {
    db.close();
  }
}

function rosterBody(db: DatabaseSync, checksum: (text: string) => string) {
  const layout = db.prepare("SELECT sql FROM sqlite_schema LIMIT 2").all();
  if (layout.length !== 1 || layout[0].sql !== schema)
    throw Error("Roster unavailable");
  const rows = db.prepare("SELECT * FROM roster LIMIT 2").all();
  const body = rows[0]?.body;
  if (
    rows.length !== 1 ||
    rows[0].id !== 1 ||
    typeof body !== "string" ||
    rows[0].checksum !== checksum(body)
  )
    throw Error("Roster unavailable");

  return body;
}

// A saved lesson is still readable if the installation is missing or busy.
// Do not create a roster or acquire a write reservation for this snapshot.
export function readRoster<T>(directory: string, run: (body: string) => T) {
  const target = storeFile(directory, name, false);
  const path = target.file;
  const identity = physicalFiles(directory, path);
  function verify() {
    target.verify();
    if (
      storage(directory) !== directory ||
      physicalFiles(directory, path) !== identity
    )
      throw Error("Roster changed");
  }
  const db = new DatabaseSync(path, { readOnly: true, timeout: 0 });
  try {
    db.exec(
      "PRAGMA trusted_schema=OFF; PRAGMA query_only=ON; PRAGMA temp_store=MEMORY; BEGIN",
    );
    if (db.prepare("PRAGMA journal_mode").get()?.journal_mode !== "delete")
      throw Error("Roster unavailable");
    const body = rosterBody(db, (text) =>
      digest(JSON.stringify([identity, text])),
    );
    verify();
    const result = run(body);
    verify();
    db.exec("COMMIT");
    return result;
  } finally {
    db.close();
  }
}
