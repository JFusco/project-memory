import type { DatabaseSync } from "node:sqlite";

export function hasProvenance(db: DatabaseSync) {
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  return version === 11 || version === 12 || version === 13;
}

// Only a save associated with an independent check requires this layout.
// Each token already binds one final card to its project and checkout.
export function initializeProvenance(db: DatabaseSync) {
  if (!db.isTransaction) throw Error("Save unavailable");
  if (hasProvenance(db)) return;
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  if (version !== 8 && version !== 9 && version !== 10)
    throw Error("Save unavailable");
  db.exec(`
    CREATE TABLE lesson_provenance(
      token TEXT PRIMARY KEY REFERENCES lesson_saved(token) ON DELETE CASCADE,
      checkout_id TEXT NOT NULL, claim TEXT NOT NULL,
      contributors TEXT NOT NULL, checksum TEXT NOT NULL
    ) STRICT;
    PRAGMA user_version=${version + 3};
  `);
}
