import { exact } from "../privacy/filter.ts";
import { title } from "../privacy/title.ts";
import type { Store } from "../store/access.ts";
import type { Connection } from "./connection.ts";

// A colon cannot occur in a manual task slug. Start with all current
// automatic selections so no broken link can make a partial list look unique.
export function catalog(s: Store, c: Pick<Connection, "tree" | "root">) {
  const rows = s.db
    .prepare(
      `SELECT h.task,h.checkpoint,h.version,t.title,r.status,u.root
    FROM handoff_selection h
    LEFT JOIN handoff_titles t ON t.tree=h.tree AND t.task=h.task
    LEFT JOIN records r ON r.id=h.checkpoint AND r.kind='checkpoint'
    LEFT JOIN sessions u ON u.id=r.session AND u.tree=h.tree AND u.task=h.task
    WHERE h.tree=? AND h.task GLOB 'handoff:*' AND h.checkpoint IS NOT NULL
    ORDER BY h.task LIMIT 21`,
    )
    .all(c.tree);
  if (rows.length > 20) throw Error("Too many titles");
  return rows.map((row) => {
    if (
      typeof row.title !== "string" ||
      row.root !== c.root ||
      (row.status !== "ready" && row.status !== "interrupted") ||
      typeof row.task !== "string" ||
      typeof row.version !== "number"
    )
      throw Error("Incomplete offer");
    return {
      task: row.task,
      checkpoint: exact(row.checkpoint),
      version: row.version,
      title: title(row.title),
    };
  });
}
