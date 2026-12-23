import type { DatabaseSync } from "node:sqlite";

export function hasProofs(db: DatabaseSync) {
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  return (
    version === 6 ||
    version === 7 ||
    version === 9 ||
    version === 10 ||
    version === 12 ||
    version === 13
  );
}

// Only an independent result for a retained candidate may add proofs.
export function initializeProofs(db: DatabaseSync) {
  if (hasProofs(db)) return;
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  if (!db.isTransaction || (version !== 5 && version !== 8 && version !== 11))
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
 PRAGMA user_version=${version + 1};`);
}
