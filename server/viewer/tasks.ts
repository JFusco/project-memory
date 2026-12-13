import type { Store } from "../store/access.ts";
import { reasons } from "../capture/policy.ts";

type Task = { tree: string; root: string; task: string; skipped: number };
type Count = {
  tree: string;
  root: string;
  task: string;
  reason: string;
  total: number;
};

// Group separately to avoid multiplying a session total by its number of reasons.
export function tasks({ db }: Store) {
  const rows = db
    .prepare(
      "SELECT tree,root,task,sum(skipped) skipped FROM sessions GROUP BY tree,root,task ORDER BY task",
    )
    .all() as Task[];
  const counts = db
    .prepare(
      "SELECT s.tree,s.root,s.task,c.reason,sum(c.total) total FROM skip_counts c JOIN sessions s ON c.session=s.id GROUP BY s.tree,s.root,s.task,c.reason",
    )
    .all() as Count[];
  const key = ({ tree, root, task }: Task | Count) =>
    JSON.stringify([tree, root, task]);
  const grouped = new Map<string, Record<string, number>>();
  for (const row of counts) {
    const code = reasons.find((reason) => reason === row.reason);
    if (!code) continue;
    const group = key(row);
    const totals = grouped.get(group) ?? {};
    totals[code] = row.total;
    grouped.set(group, totals);
  }
  return rows.map((row) => ({
    ...row,
    activityAvailable: true,
    skipReasons: grouped.get(key(row)) ?? {},
  }));
}
