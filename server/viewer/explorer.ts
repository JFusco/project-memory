import { eligible, visible } from "../retrieval/visible.ts";
import { basename } from "node:path";
import { reasons } from "../capture/policy.ts";
import type { Store } from "../store/access.ts";

const pageSize = 5;

// Page whole tasks so an agent sharing a task never drops off its edge.
// Totals always cover all retained records even on a later graph page.
export function explorer(
  { db, now }: Store,
  offset: unknown = 0,
  dashboard?: { reasons: boolean },
) {
  if (typeof offset !== "number" || !Number.isSafeInteger(offset) || offset < 0)
    throw Error();
  const include = dashboard ? visible(now) : eligible;
  const totals = db
    .prepare(
      `SELECT count(*) total,
 count(*) FILTER(WHERE kind='prompt') prompt,
 count(*) FILTER(WHERE kind='tool') tool,
 count(*) FILTER(WHERE kind='stop') stop,
 count(*) FILTER(WHERE kind='checkpoint') checkpoint FROM records r JOIN sessions s ON s.id=r.session WHERE ${include}`,
    )
    .get();
  const groups = db
    .prepare(
      `WITH links AS (
 SELECT s.tree,s.task,s.agent,s.root, count(*) records,max(r.created) latest,
 min(s.id LIKE 'auto-%') automatic
 FROM sessions s JOIN records r ON r.session=s.id WHERE ${include}
 GROUP BY s.tree,s.task,s.agent
 ), ranked AS (
 SELECT *,max(latest) OVER(PARTITION BY tree,task) last,
 sum(records) OVER(PARTITION BY tree) treeTotal,
 sum(records) OVER(PARTITION BY agent) agentTotal FROM links
 ), pages AS (
 SELECT *, dense_rank() OVER(ORDER BY last DESC,tree,task) position FROM ranked
 )
 SELECT * FROM pages WHERE position>? AND position<=?
 ORDER BY position,agent`,
    )
    .all(offset, offset + pageSize + 1);
  const preview = db.prepare(`SELECT json_extract(r.content,'$.summary') topics
 FROM records r JOIN sessions s ON s.id=r.session
 WHERE s.tree=? AND s.task=? AND r.kind='prompt' ${dashboard ? "AND " + include : ""} ORDER BY r.created DESC,r.rowid DESC LIMIT 1`);
  const links = groups
    .filter((row) => Number(row.position) <= offset + pageSize)
    .map(
      ({
        root,
        tree,
        task,
        agent,
        records,
        latest,
        treeTotal,
        agentTotal,
        automatic,
      }) => ({
        tree,
        worktree: basename(String(root)),
        task,
        agent,
        records,
        latest,
        treeTotal,
        agentTotal,
        automatic: Boolean(automatic),
        topics: preview.get(tree, task)?.topics ?? null,
      }),
    );
  const skipped = db
    .prepare(
      `SELECT coalesce(sum(skipped),0) n FROM sessions s ${dashboard ? "WHERE " + eligible : ""}`,
    )
    .get()?.n;
  const counts =
    dashboard && !dashboard.reasons
      ? []
      : db
          .prepare(
            `SELECT reason,sum(total) n FROM skip_counts c ${dashboard ? "JOIN sessions s ON s.id=c.session WHERE " + eligible : ""} GROUP BY reason`,
          )
          .all();
  const skipReasons = Object.fromEntries(
    counts
      .filter((r) => reasons.some((code) => code === r.reason))
      .map((r) => [r.reason, r.n]),
  );
  return {
    totals,
    links,
    skipped,
    skipReasons,
    more: groups.some((row) => Number(row.position) > offset + pageSize),
  };
}
