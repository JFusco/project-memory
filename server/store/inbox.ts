import type { DatabaseSync } from "node:sqlite";

export function hasInbox(db: DatabaseSync) {
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  return (
    version === 8 ||
    version === 9 ||
    version === 10 ||
    version === 11 ||
    version === 12 ||
    version === 13
  );
}

// Install only as part of the first accepted proposal. Preserve the
// existing proof and sharing capabilities without granting either one.
export function initializeInbox(db: DatabaseSync) {
  if (!db.isTransaction) throw Error("Inbox unavailable");
  if (hasInbox(db)) return;
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  if (version !== 5 && version !== 6 && version !== 7)
    throw Error("Inbox unavailable");
  db.exec(`
    CREATE TABLE proposal_writers(
      serial INTEGER PRIMARY KEY AUTOINCREMENT, epoch TEXT NOT NULL,
      tree TEXT NOT NULL, root TEXT NOT NULL, agent TEXT NOT NULL,
      provider TEXT NOT NULL, stamp TEXT NOT NULL UNIQUE,
      UNIQUE(epoch,tree,root,agent,provider)
    ) STRICT;
    CREATE TABLE lesson_pending(
      writer_stamp TEXT NOT NULL REFERENCES proposal_writers(stamp),
      duplicate_key TEXT NOT NULL, revision TEXT NOT NULL, created INTEGER NOT NULL,
      token TEXT NOT NULL UNIQUE, version INTEGER NOT NULL,
      operation TEXT NOT NULL, symptom TEXT NOT NULL,
      problem TEXT NOT NULL, fix TEXT NOT NULL, "check" TEXT NOT NULL,
      PRIMARY KEY(writer_stamp,duplicate_key)
    ) STRICT;
    CREATE TABLE lesson_dismissals(
      epoch TEXT NOT NULL, tree TEXT NOT NULL, root TEXT NOT NULL,
      duplicate_key TEXT NOT NULL, dismissed INTEGER NOT NULL, through_serial INTEGER NOT NULL,
      PRIMARY KEY(epoch,tree,root,duplicate_key)
    ) STRICT;
    CREATE TABLE lesson_saved(
      id TEXT PRIMARY KEY, epoch TEXT NOT NULL, tree TEXT NOT NULL, root TEXT NOT NULL,
      saved INTEGER NOT NULL, token TEXT NOT NULL UNIQUE, version INTEGER NOT NULL,
      operation TEXT NOT NULL, symptom TEXT NOT NULL,
      problem TEXT NOT NULL, fix TEXT NOT NULL, "check" TEXT NOT NULL
    ) STRICT;
    CREATE TRIGGER inbox_withdrawn AFTER DELETE ON lesson_policy BEGIN
      DELETE FROM lesson_pending;
      DELETE FROM lesson_dismissals;
      DELETE FROM proposal_writers;
      DELETE FROM lesson_saved;
    END;
    PRAGMA user_version=${version + 3};
  `);
}
