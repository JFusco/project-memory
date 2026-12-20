import type { DatabaseSync } from "node:sqlite";
export function initialize(db: DatabaseSync) {
  db.exec(`
 CREATE TABLE IF NOT EXISTS project (id TEXT PRIMARY KEY, name TEXT, enabled INTEGER, events INTEGER);
 CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, tree TEXT, root TEXT, task TEXT, agent TEXT, native TEXT, active INTEGER, skipped INTEGER DEFAULT 0);
 CREATE UNIQUE INDEX IF NOT EXISTS bound ON sessions(agent,native) WHERE active=1;
 CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, session TEXT REFERENCES sessions(id), kind TEXT, content TEXT, revision TEXT, created INTEGER, status TEXT, claimed TEXT, corrected INTEGER, originalKind TEXT);
 CREATE INDEX IF NOT EXISTS recent ON records(created DESC);
 CREATE VIRTUAL TABLE IF NOT EXISTS lookup USING fts5(content);
 INSERT INTO lookup(lookup,rank) VALUES ('secure-delete',1);
 CREATE TRIGGER IF NOT EXISTS added AFTER INSERT ON records BEGIN INSERT INTO lookup(rowid,content) VALUES(new.rowid,new.content); END;
 CREATE TRIGGER IF NOT EXISTS removed AFTER DELETE ON records BEGIN DELETE FROM lookup WHERE rowid=old.rowid; END;
 CREATE TRIGGER IF NOT EXISTS edited AFTER UPDATE OF content ON records BEGIN UPDATE lookup SET content=new.content WHERE rowid=old.rowid; END;
 CREATE TABLE IF NOT EXISTS deliveries(key TEXT PRIMARY KEY, received INTEGER);
 PRAGMA user_version=1;
 `);
}

// Additive for databases already enabled and for concurrently installed older clients.
export function ensureSkipCounts(db: DatabaseSync) {
  db.exec(`CREATE TABLE IF NOT EXISTS baseline (
    section TEXT PRIMARY KEY, tree TEXT NOT NULL, root TEXT NOT NULL,
    source TEXT NOT NULL, blob TEXT NOT NULL, revision TEXT NOT NULL, text TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS capture_activity (
    session TEXT REFERENCES sessions(id), day TEXT NOT NULL, collector INTEGER NOT NULL,
    outcome TEXT NOT NULL, band TEXT NOT NULL, total INTEGER NOT NULL,
    PRIMARY KEY(session,day,collector,outcome,band));
    CREATE INDEX IF NOT EXISTS activity_day ON capture_activity(day);`);
  db.exec(
    "CREATE TABLE IF NOT EXISTS skip_counts (session TEXT REFERENCES sessions(id), reason TEXT, total INTEGER NOT NULL, PRIMARY KEY(session,reason))",
  );
}

// Version two was used by an incompatible experimental format. Only an explicit
// handoff save or opt-in may introduce this layout.
export function initializeSelection(db: DatabaseSync) {
  db.exec(`CREATE TABLE handoff_selection(
    tree TEXT NOT NULL, task TEXT NOT NULL, checkpoint TEXT,
    version INTEGER NOT NULL CHECK(version BETWEEN 1 AND 9007199254740991),
    PRIMARY KEY(tree,task)) STRICT;
    PRAGMA user_version=3;`);
}
