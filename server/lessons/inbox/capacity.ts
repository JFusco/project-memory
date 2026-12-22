import type { DatabaseSync } from "node:sqlite";
import { cutoff } from "../../retention/expire.ts";

// Count each writer's copy, including withheld content. A future timestamp
// cannot make a stored row free. Call only on an installed inbox.
export function inboxFull(db: DatabaseSync, now: number) {
  const before = cutoff(now);
  const pending = Number(
    db
      .prepare("SELECT count(*) AS n FROM lesson_pending WHERE created>?")
      .get(before)?.n,
  );
  if (pending >= 200) return true;
  const markers = Number(
    db
      .prepare("SELECT count(*) AS n FROM lesson_dismissals WHERE dismissed>?")
      .get(before)?.n,
  );
  return pending + markers >= 400;
}
