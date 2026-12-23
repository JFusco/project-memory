import { DatabaseSync } from "node:sqlite";
import { checkCompatibility } from "./compatibility.ts";
import { storeFile } from "./file.ts";
import { policy, type Store } from "./access.ts";

// Unlike ordinary access, a failed decision may not commit maintenance.
// The installation reservation belongs to the caller and outlives this one.
export function lessonTransaction(
  home: string,
  project: string,
  expected: () => void,
  clock: () => number,
  decide: (s: Store) => void,
  committing: () => void,
) {
  const { file, verify } = storeFile(home, project, false, expected);
  const db = new DatabaseSync(file, { timeout: 1500 });
  try {
    db.exec(
      "PRAGMA trusted_schema=OFF; PRAGMA temp_store=MEMORY; PRAGMA secure_delete=ON; PRAGMA synchronous=EXTRA; PRAGMA fullfsync=ON; BEGIN IMMEDIATE",
    );
    verify();
    checkCompatibility(db, project, false);
    const s = { db, now: clock() };
    if (!Number.isSafeInteger(s.now) || s.now < 0 || policy(s).enabled !== 1)
      throw Error("Unavailable selection");
    decide(s);
    verify();
    committing();
    db.exec("COMMIT");
  } finally {
    db.close();
  }
}
