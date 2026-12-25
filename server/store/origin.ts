import type { DatabaseSync } from "node:sqlite";
import { hasInbox } from "./inbox.ts";

export function hasOrigin(db: DatabaseSync) {
  return !!db
    .prepare(
      "SELECT 1 FROM sqlite_schema WHERE type='table' AND name='lesson_origin'",
    )
    .get();
}

// Only reported cards need this extension. An older reviewed save retains
// its original token and never acquires an inferred receipt.
export function initializeOrigin(db: DatabaseSync) {
  if (!db.isTransaction || !hasInbox(db)) throw Error("Origin unavailable");
  if (hasOrigin(db)) return;
  db.exec("SAVEPOINT install_origin");
  try {
    db.exec(`
      CREATE TABLE lesson_origin(
        token TEXT PRIMARY KEY REFERENCES lesson_saved(token) ON DELETE CASCADE
          CHECK(length(token)=101 AND octet_length(token)=101),
        id TEXT NOT NULL UNIQUE
          CHECK(length(id)=64 AND octet_length(id)=64 AND id NOT GLOB '*[^a-f0-9]*'),
        receipt TEXT NOT NULL UNIQUE
          CHECK(length(receipt)=64 AND octet_length(receipt)=64 AND receipt NOT GLOB '*[^a-f0-9]*')
      ) STRICT;
      CREATE TABLE lesson_suppression(
        id TEXT PRIMARY KEY
          CHECK(length(id)=64 AND octet_length(id)=64 AND id NOT GLOB '*[^a-f0-9]*'),
        forgotten INTEGER NOT NULL CHECK(forgotten BETWEEN 0 AND 9007199254740991)
      ) STRICT;
      CREATE TRIGGER origin_withdrawn AFTER DELETE ON lesson_policy BEGIN
        DELETE FROM lesson_suppression;
      END;
      RELEASE install_origin;
    `);
  } catch (error) {
    db.exec("ROLLBACK TO install_origin; RELEASE install_origin");
    throw error;
  }
}
