import { DatabaseSync } from "node:sqlite";
import { closeSync, existsSync, openSync } from "node:fs";
import { join } from "node:path";
import { owned, storage } from "../privacy/storage.ts";
import { ensureSkipCounts, initialize } from "./schema.ts";
import { expire } from "../retention/expire.ts";

export type Store = { db: DatabaseSync; now: number };
export type Policy = { name: string; enabled: number; events: number };
export function policy({ db }: Store) {
  const p = db.prepare("SELECT name,enabled,events FROM project").get() as
    Policy | undefined;
  if (!p) throw Error("Unknown project");
  return p;
}
export function access<T>(
  home: string,
  id: string,
  fn: (s: Store) => T,
  create = false,
  now = Date.now(),
) {
  if (!/^[a-f0-9]{64}$/.test(id)) throw Error("Unknown project");
  const file = join(storage(home, create), id + ".sqlite");
  if (create && !existsSync(file)) closeSync(openSync(file, "wx", 0o600));
  owned(file, "file");
  for (const suffix of ["-wal", "-shm", "-journal"])
    if (existsSync(file + suffix)) owned(file + suffix, "file");
  const db = new DatabaseSync(file);
  try {
    db.exec(
      "PRAGMA busy_timeout=3000; PRAGMA secure_delete=ON; PRAGMA temp_store=MEMORY; BEGIN IMMEDIATE",
    );
    if (create) initialize(db);
    if (!create && !db.prepare("SELECT 1 FROM project WHERE id=?").get(id))
      throw Error("Wrong project");
    ensureSkipCounts(db);
    expire(db, now);
    db.exec("SAVEPOINT operation");
    let result: T;
    try {
      result = fn({ db, now });
    } catch (error) {
      if (!create) db.exec("ROLLBACK TO operation; RELEASE operation; COMMIT");
      throw error;
    }
    db.exec("RELEASE operation; COMMIT");
    return result;
  } finally {
    db.close();
  }
}
