import type { Store } from "../store/access.ts";

export const reasons = [
  "noTopic",
  "unsupportedTool",
  "longPrompt",
  "emptyPrompt",
  "privacy",
  "invalidMetadata",
] as const;
export type SkipReason = (typeof reasons)[number];

// Keep the original lifetime total for older viewers and mixed client versions.
// The enclosing store transaction updates both counters or neither.
export function skip({ db }: Store, session: string, reason: SkipReason) {
  db.prepare("UPDATE sessions SET skipped=skipped+1 WHERE id=?").run(session);
  db.prepare(
    "INSERT INTO skip_counts(session,reason,total) VALUES (?,?,1) ON CONFLICT(session,reason) DO UPDATE SET total=total+1",
  ).run(session, reason);
  return { captured: false };
}
