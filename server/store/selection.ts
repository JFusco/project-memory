import { initializeSelection } from "./schema.ts";
import type { DatabaseSync } from "node:sqlite";
import type { Scope } from "../sessions/bind.ts";

export type Selection = { checkpoint: string | null; version: number };

function extended(db: DatabaseSync) {
  const version = db.prepare("PRAGMA user_version").get()?.user_version;
  return (
    version === 3 ||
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

export function selection(db: DatabaseSync, scope: Scope): Selection {
  const empty = { checkpoint: null, version: 0 };
  if (!extended(db)) return empty;
  const row = db
    .prepare(
      "SELECT checkpoint,version FROM handoff_selection WHERE tree=? AND task=?",
    )
    .get(scope.tree, scope.task);
  return row ? (row as Selection) : empty;
}

export function advance(
  db: DatabaseSync,
  scope: Scope,
  expected: number,
  checkpoint: string | null,
) {
  if (
    !db.isTransaction ||
    !Number.isSafeInteger(expected) ||
    expected < 0 ||
    expected >= Number.MAX_SAFE_INTEGER
  )
    throw Error("Invalid handoff version");
  if (!extended(db)) initializeSelection(db);
  const result =
    expected === 0
      ? db
          .prepare("INSERT OR IGNORE INTO handoff_selection VALUES(?,?,?,1)")
          .run(scope.tree, scope.task, checkpoint)
      : db
          .prepare(
            "UPDATE handoff_selection SET checkpoint=?,version=version+1 WHERE tree=? AND task=? AND version=?",
          )
          .run(checkpoint, scope.tree, scope.task, expected);
  if (result.changes !== 1) throw Error("Handoff conflict");
  return expected + 1;
}

// Run after the scoped mutation, before the enclosing operation commits.
// A cleared reference still owns its version. Never infer an older target.
export function updateSelection(
  db: DatabaseSync,
  scope: Scope,
  changed: string,
  replacement: string | null,
) {
  const prior = selection(db, scope);
  if (prior.checkpoint === changed)
    advance(db, scope, prior.version, replacement);
}
