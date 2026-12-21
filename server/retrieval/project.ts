import { eligible, visible, searchTerms } from "./visible.ts";
import { exact } from "../privacy/filter.ts";
import { basename } from "node:path";
import { fields, slug } from "../privacy/filter.ts";
import type { Store } from "../store/access.ts";

// Read-only project browsing is available to local operators and the paired viewer.
// Session history and mutations retain their mandatory task scope.
export function projectRecords(
  { db, now }: Store,
  filter: unknown = {},
  offset: unknown = 0,
  dashboard?: { query?: unknown; kind?: unknown; id?: unknown },
) {
  const { tree, task, agent } = fields(filter, ["tree", "task", "agent"]);
  if (typeof offset !== "number" || !Number.isSafeInteger(offset) || offset < 0)
    throw Error();
  const args: string[] = [];
  let where = dashboard ? visible(now) : eligible;
  if (dashboard?.kind !== undefined) {
    if (
      !["prompt", "stop", "tool", "checkpoint"].some(
        (k) => k === dashboard.kind,
      )
    )
      throw Error();
    where += " AND r.kind=?";
    args.push(String(dashboard.kind));
  }
  if (dashboard?.query !== undefined) {
    where += " AND r.rowid IN (SELECT rowid FROM lookup WHERE lookup MATCH ?)";
    args.push(searchTerms(dashboard.query));
  }
  if (dashboard?.id !== undefined) {
    where += " AND r.id=?";
    args.push(exact(dashboard.id));
  }
  if (tree !== undefined) {
    if (typeof tree !== "string" || !/^[0-9a-f]{64}$/.test(tree)) throw Error();
    where += " AND s.tree=?";
    args.push(tree);
  }
  if (task !== undefined) {
    if (!tree) throw Error();
    where += " AND s.task=?";
    args.push(slug(task));
  }
  if (agent !== undefined) {
    where += " AND s.agent=?";
    args.push(slug(agent));
  }
  const rows = db
    .prepare(
      `SELECT s.tree,s.root,s.task,s.agent,r.id,r.created,r.kind,r.status,
  ${dashboard?.id !== undefined ? "r.revision,r.corrected,r.content," : ""}
  json_extract(r.content,'$.summary') summary,json_extract(r.content,'$.next') next
 FROM records r JOIN sessions s ON s.id=r.session WHERE ${where}
 ORDER BY r.created DESC,r.rowid DESC LIMIT 26 OFFSET ?`,
    )
    .all(...args, offset);
  if (dashboard?.id !== undefined && !rows.length) throw Error("Stale offer");
  return {
    more: rows.length > 25,
    items: rows
      .slice(0, 25)
      .map(({ root, summary, next, id, content, ...record }) => ({
        id,
        ...record,
        worktree: basename(String(root)),
        details:
          typeof content === "string" ? display(content) : { summary, next },
      })),
  };
}

function display(content: string) {
  const row = fields(JSON.parse(content), [
    "summary",
    "decision",
    "verification",
    "evidence",
    "failed",
    "question",
    "next",
  ]);
  if (
    !Object.values(row).every((v) => typeof v === "string" && v.length <= 500)
  )
    throw Error();
  return row;
}
