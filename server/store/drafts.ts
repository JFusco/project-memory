import type { DatabaseSync } from "node:sqlite";

export function hasDrafts(db: DatabaseSync) {
  return !!db
    .prepare(
      "SELECT 1 FROM sqlite_schema WHERE type='table' AND name='handoff_drafts'",
    )
    .get();
}

// This optional extension is independent of lesson storage. No search trigger.
export function initializeDrafts(db: DatabaseSync) {
  db.exec(`CREATE TABLE handoff_drafts(
    id TEXT PRIMARY KEY, tree TEXT NOT NULL, root TEXT NOT NULL,
    task TEXT NOT NULL, checkpoint TEXT NOT NULL, version INTEGER NOT NULL,
    writer TEXT NOT NULL, agent TEXT NOT NULL, stamp TEXT NOT NULL,
    revision TEXT NOT NULL, created INTEGER NOT NULL, note TEXT NOT NULL
  ) STRICT`);
}

// The earlier draft layout recognizes only grant-backed writes. This exact
// partial index keeps older engines from pruning locally authorized drafts.
export function enableLocalDrafts(db: DatabaseSync) {
  db.exec(`CREATE INDEX IF NOT EXISTS desktop_progress ON handoff_drafts(writer)
    WHERE agent='desktop-progress'`);
}

// Run within the same reservation as expiry, withdrawal or a forgotten source.
// A superseded proposal remains readable locally until dismissed or expired.
export function pruneDrafts(db: DatabaseSync, before: number) {
  if (!hasDrafts(db)) return;
  db.prepare(
    `DELETE FROM handoff_drafts AS d WHERE created<=?
    OR NOT EXISTS (SELECT 1 FROM project WHERE enabled=1)
    OR NOT (
      EXISTS (SELECT 1 FROM handoff_grants g WHERE g.tree=d.tree
        AND g.root=d.root AND g.agent=d.agent AND g.stamp=d.stamp)
      OR (d.agent='desktop-progress' AND d.stamp=d.writer AND EXISTS (
        SELECT 1 FROM sessions u WHERE u.id=d.writer AND u.tree=d.tree
        AND u.root=d.root AND u.agent='manual' AND u.task=d.task)))
    OR NOT EXISTS (SELECT 1 FROM records WHERE id=d.checkpoint)
    OR NOT EXISTS (SELECT 1 FROM handoff_selection h WHERE h.tree=d.tree
      AND h.task=d.task AND h.checkpoint IS NOT NULL)`,
  ).run(before);
  if (!db.prepare("SELECT 1 FROM handoff_drafts LIMIT 1").get())
    db.exec("DROP TABLE handoff_drafts");
  else if (
    !db
      .prepare(
        "SELECT 1 FROM handoff_drafts WHERE agent='desktop-progress' LIMIT 1",
      )
      .get()
  )
    db.exec("DROP INDEX IF EXISTS desktop_progress");
}
