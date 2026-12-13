import { bands, reasons } from "../capture/policy.ts";
import { localDay } from "../retention/day.ts";
import type { Scope } from "../sessions/bind.ts";
import type { Store } from "../store/access.ts";

// Only a selected task gets the breakdown. Never return session IDs or unrecognized labels.
export function activity(
  { db, now }: Store,
  { tree, task }: Scope,
  root: unknown,
) {
  if (typeof root !== "string" || !root) throw Error("Missing worktree");
  const rows = db
    .prepare(
      `SELECT day,collector,outcome,band,sum(total) total
    FROM capture_activity c JOIN sessions s ON s.id=c.session
    WHERE s.tree=? AND s.root=? AND s.task=? AND day BETWEEN ? AND ?
    GROUP BY day,collector,outcome,band ORDER BY day DESC,collector DESC`,
    )
    .all(tree, root, task, localDay(now, -29), localDay(now));
  const outcomes: readonly string[] = ["saved", ...reasons];
  const ranges: readonly string[] = ["", ...bands];
  return rows.filter(
    ({ day, collector, outcome, band, total }) =>
      typeof day === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(day) &&
      typeof collector === "number" &&
      Number.isSafeInteger(collector) &&
      collector > 0 &&
      typeof total === "number" &&
      Number.isSafeInteger(total) &&
      total > 0 &&
      typeof outcome === "string" &&
      outcomes.includes(outcome) &&
      typeof band === "string" &&
      ranges.includes(band),
  );
}
