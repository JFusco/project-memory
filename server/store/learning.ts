import type { DatabaseSync } from "node:sqlite";
import { initializeDiscovery } from "./discovery.ts";

export function hasLearning(db: DatabaseSync) {
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  return (
    version === 5 ||
    version === 6 ||
    version === 7 ||
    version === 8 ||
    version === 9 ||
    version === 10 ||
    version === 11 ||
    version === 12 ||
    version === 13
  );
}

// Opt-in alone installs these tables. A candidate is a reference, never a
// second copy of a private checkpoint or a full-text search entry.
export function initializeLearning(db: DatabaseSync) {
  if (hasLearning(db)) return;
  initializeDiscovery(db);
  db.exec(`
    CREATE TABLE lesson_policy(
      id INTEGER PRIMARY KEY CHECK(id=1), epoch TEXT NOT NULL,
      opened INTEGER NOT NULL, window INTEGER NOT NULL, used INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE lesson_candidates(
      source TEXT PRIMARY KEY REFERENCES records(id), attempt TEXT UNIQUE NOT NULL,
      operation TEXT NOT NULL, symptom TEXT NOT NULL, created INTEGER NOT NULL
    ) STRICT;
    CREATE TRIGGER lesson_edited BEFORE UPDATE ON records BEGIN
      DELETE FROM lesson_candidates WHERE source=old.id;
    END;
    CREATE TRIGGER lesson_removed BEFORE DELETE ON records BEGIN
      DELETE FROM lesson_candidates WHERE source=old.id;
    END;
    CREATE TRIGGER lesson_withdrawn AFTER DELETE ON lesson_policy BEGIN
      DELETE FROM lesson_candidates;
    END;
    CREATE TRIGGER lesson_disabled AFTER UPDATE OF enabled ON project WHEN new.enabled=0 BEGIN
      DELETE FROM lesson_policy;
    END;
    PRAGMA user_version=5;
  `);
}
