import type { DatabaseSync } from "node:sqlite";

export function hasProofs(db: DatabaseSync) {
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  return version === 6 || version === 7;
}

// Only an independent result for a retained candidate may upgrade v5.
export function initializeProofs(db: DatabaseSync) {
  if (hasProofs(db)) return;
  if (
    !db.isTransaction ||
    db.prepare("PRAGMA user_version").get()?.user_version !== 5
  )
    throw Error("Learning unavailable");
  db.exec(`
 CREATE TABLE lesson_proofs(
    source TEXT PRIMARY KEY REFERENCES lesson_candidates(source),
    problem TEXT NOT NULL, method TEXT NOT NULL, remedy TEXT NOT NULL,
    disputed INTEGER NOT NULL CHECK(disputed IN (0,1)),
    checked INTEGER NOT NULL
 ) STRICT;
 CREATE TRIGGER lesson_invalidated BEFORE DELETE ON lesson_candidates BEGIN
    DELETE FROM lesson_proofs WHERE source=old.source;
 END;
 PRAGMA user_version=6;`);
}
