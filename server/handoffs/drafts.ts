import { randomUUID } from "node:crypto";
import { details } from "../decisions/checkpoint.ts";
import { permission } from "../projects/grants.ts";
import type { Identity } from "../projects/identity.ts";
import { requireConnection, type Connection } from "../sessions/connection.ts";
import type { Store } from "../store/access.ts";
import {
  hasDrafts,
  initializeDrafts,
  enableLocalDrafts,
} from "../store/drafts.ts";
import { selection } from "../store/selection.ts";

// The caller has already authorized the live writer and checked its receipt.
export function stageDraft(
  s: Store,
  repo: Identity,
  writer: Connection,
  task: string,
  version: number,
  input: unknown,
  source: "verified" | "local" = "verified",
) {
  requireConnection(s, writer, task);
  const local =
    source === "local" &&
    writer.agent === "manual" &&
    writer.provider === "local";
  const stamp = local ? writer.id : permission(s, writer);
  const { db } = s;
  const { tree, root, revision } = repo;
  const head = selection(db, { tree, task });
  if (
    !db.isTransaction ||
    !stamp ||
    tree !== writer.tree ||
    root !== writer.root ||
    repo.project !== writer.project ||
    head.version !== version ||
    !head.checkpoint
  )
    throw Error("Draft unavailable");
  const value = details(input);
  const note = JSON.stringify({
    ...JSON.parse(value.content),
    ...(value.status === "interrupted" ? { interrupted: true } : {}),
  });
  if (!hasDrafts(db)) initializeDrafts(db);
  const where = "tree=? AND root=? AND task=?";
  const key = [tree, root, task];
  if (
    db
      .prepare(
        `SELECT 1 FROM handoff_drafts WHERE ${where}
    AND version=? AND writer=? AND stamp=? AND revision=? AND note=?`,
      )
      .get(...key, version, writer.id, stamp, revision, note)
  )
    return true;
  // Never evict a different proposal to make room.
  if (
    db
      .prepare(`SELECT 1 FROM handoff_drafts WHERE ${where} LIMIT 1 OFFSET 39`)
      .get(...key)
  )
    return false;
  if (local) enableLocalDrafts(db);
  db.prepare("INSERT INTO handoff_drafts VALUES (?,?,?,?,?,?,?,?,?,?,?,?)").run(
    randomUUID(),
    ...key,
    head.checkpoint,
    version,
    writer.id,
    local ? "desktop-progress" : writer.agent,
    stamp,
    revision,
    s.now,
    note,
  );
  return true;
}
