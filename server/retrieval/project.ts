import { basename } from "node:path";
import { fields, slug } from "../privacy/filter.ts";
import type { Store } from "../store/access.ts";

// Read-only project browsing is available only to the paired viewer.
// Session history and mutations retain their mandatory task scope.
export function projectRecords(
  { db }: Store,
  filter: unknown = {},
  offset: unknown = 0,
) {
  const { tree, task, agent } = fields(filter, ["tree", "task", "agent"]);
  if (typeof offset !== "number" || !Number.isSafeInteger(offset) || offset < 0)
    throw Error();
  const args: string[] = [];
  let where = "s.id NOT GLOB 'live-*'";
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
  json_extract(r.content,'$.summary') summary,json_extract(r.content,'$.next') next
 FROM records r JOIN sessions s ON s.id=r.session WHERE ${where}
 ORDER BY r.created DESC,r.rowid DESC LIMIT 26 OFFSET ?`,
    )
    .all(...args, offset);
  return {
    more: rows.length > 25,
    items: rows.slice(0, 25).map(({ root, summary, next, id, ...record }) => ({
      id,
      ...record,
      worktree: basename(String(root)),
      details: { summary, next },
    })),
  };
}
