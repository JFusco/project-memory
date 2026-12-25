import { eligible, visible } from "../retrieval/visible.ts";
import type { Store } from "../store/access.ts";

export function eventCounts({ db, now }: Store, dashboard: boolean) {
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
  const skipped = db
    .prepare(
      `SELECT coalesce(sum(skipped),0) n FROM sessions s ${dashboard ? "WHERE " + eligible : ""}`,
    )
    .get()?.n;
  return { totals, skipped };
}
