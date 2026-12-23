import type { DatabaseSync } from "node:sqlite";
import { initializeSelection } from "./schema.ts";

export function hasDiscoveryLayout(db: DatabaseSync) {
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  return (
    version === 4 ||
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

// An explicit grant or the first locally approved new task can extend the format.
export function initializeDiscovery(db: DatabaseSync) {
  if (hasDiscoveryLayout(db)) return;
  if (db.prepare("PRAGMA user_version").get()?.user_version === 1)
    initializeSelection(db);
  db.exec(`CREATE TABLE handoff_grants(
    tree TEXT NOT NULL, root TEXT NOT NULL, agent TEXT NOT NULL,
    provider TEXT NOT NULL, stamp TEXT NOT NULL,
    PRIMARY KEY(tree,root,agent,provider)) STRICT;
    CREATE TABLE handoff_titles(
    tree TEXT NOT NULL, task TEXT NOT NULL, title TEXT NOT NULL,
    PRIMARY KEY(tree,task)) STRICT;
    PRAGMA user_version=4;`);
}
