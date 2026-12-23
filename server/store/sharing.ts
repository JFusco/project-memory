import type { DatabaseSync } from "node:sqlite";

export function hasShares(db: DatabaseSync) {
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  return version === 7 || version === 10 || version === 13;
}

// Only the source of an explicit local decision needs this layout.
export function initializeShares(db: DatabaseSync) {
  if (hasShares(db)) return;
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  if (!db.isTransaction || (version !== 6 && version !== 9 && version !== 12))
    throw Error("Review unavailable");
  db.exec(`
 CREATE TABLE lesson_shares(
   source TEXT NOT NULL REFERENCES lesson_proofs(source),
   destination TEXT NOT NULL, approval TEXT NOT NULL,
   PRIMARY KEY(source,destination)
 ) STRICT;
 CREATE TABLE lesson_decision(id INTEGER PRIMARY KEY CHECK(id=1), stamp TEXT NOT NULL) STRICT;
 CREATE TRIGGER lesson_retracted BEFORE DELETE ON lesson_proofs BEGIN
    DELETE FROM lesson_shares WHERE source=old.source;
 END;
 CREATE TRIGGER lesson_revised BEFORE UPDATE ON lesson_proofs BEGIN
    DELETE FROM lesson_shares WHERE source=old.source;
 END;
 PRAGMA user_version=${version + 1};`);
}
