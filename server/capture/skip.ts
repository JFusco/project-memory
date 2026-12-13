import type { SkipReason } from "./policy.ts";
import { countActivity } from "./activity.ts";
import type { Store } from "../store/access.ts";

// Keep the original lifetime total for older viewers and mixed client versions.
// The enclosing store transaction updates both counters or neither.
export function skip(
  s: Store,
  session: string,
  reason: SkipReason,
  event: Record<string, unknown>,
) {
  const { db } = s;
  countActivity(s, session, event, reason);
  db.prepare("UPDATE sessions SET skipped=skipped+1 WHERE id=?").run(session);
  db.prepare(
    "INSERT INTO skip_counts(session,reason,total) VALUES (?,?,1) ON CONFLICT(session,reason) DO UPDATE SET total=total+1",
  ).run(session, reason);
  return { captured: false };
}
