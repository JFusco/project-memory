import type { Store } from "../store/access.ts";
import { type SkipReason, bands, collector, promptLimit } from "./policy.ts";
import { localDay } from "../retention/day.ts";

function lengthBand(event: Record<string, unknown>) {
  if (event.kind !== "prompt" || typeof event.prompt !== "string") return "";
  const size = event.prompt.length;
  return size <= 2000
    ? bands[0]
    : size <= 8000
      ? bands[1]
      : size <= promptLimit
        ? bands[2]
        : bands[3];
}

export function countActivity(
  { db, now }: Store,
  session: string,
  event: Record<string, unknown>,
  outcome: SkipReason | "saved",
) {
  if (outcome === "saved" && event.kind !== "prompt") return;
  db.prepare(
    `INSERT INTO capture_activity(session,day,collector,outcome,band,total) VALUES(?,?,?,?,?,1)
    ON CONFLICT(session,day,collector,outcome,band) DO UPDATE SET total=total+1`,
  ).run(session, localDay(now), collector, outcome, lengthBand(event));
}
