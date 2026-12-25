import { DatabaseSync } from "node:sqlite";
import { reservationTimeout } from "../projects/reservation-timeout.ts";
import { storeFile } from "./file.ts";
import { checkCompatibility } from "./compatibility.ts";
import { ensureSkipCounts, initialize } from "./schema.ts";
import { pruneDrafts } from "./drafts.ts";
import { cutoff, expire } from "../retention/expire.ts";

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
  expected?: () => void,
  reserved?: (s: Store) => void,
  deadline?: number,
) {
  const { file, fresh, verify } = storeFile(home, id, create, expected);
  const db = new DatabaseSync(file);
  try {
    const setup = "PRAGMA secure_delete=ON; PRAGMA temp_store=MEMORY";
    if (deadline === undefined) {
      db.exec(`PRAGMA busy_timeout=3000; ${setup}; BEGIN IMMEDIATE`);
    } else {
      // Only admission may wait. Never reuse the same wait at commit.
      db.exec(setup);
      db.exec(
        `PRAGMA busy_timeout=${reservationTimeout(deadline)}; BEGIN IMMEDIATE; PRAGMA busy_timeout=0`,
      );
      reservationTimeout(deadline);
    }
    verify();
    checkCompatibility(db, id, fresh);
    // A caller may refuse this reservation once, before any maintenance.
    // Its exception aborts the outer transaction. Never repeat it at commit.
    reserved?.({ db, now });
    reservationTimeout(deadline);
    if (fresh) initialize(db);
    ensureSkipCounts(db);
    expire(db, now);
    pruneDrafts(db, cutoff(now));
    db.exec("SAVEPOINT operation");
    let result: { ok: true; value: T } | { ok: false; error: unknown };
    try {
      result = { ok: true, value: fn({ db, now }) };
    } catch (error) {
      if (create) throw error;
      result = { ok: false, error };
    }
    // A changed selection must abort the entire reservation, even when the
    // operation failed and only the earlier maintenance would be committed.
    if (result.ok) pruneDrafts(db, cutoff(now));
    if (expected) verify();
    reservationTimeout(deadline);
    if (!result.ok) {
      db.exec("ROLLBACK TO operation; RELEASE operation; COMMIT");
      throw result.error;
    }
    db.exec("RELEASE operation; COMMIT");
    return result.value;
  } finally {
    db.close();
  }
}
