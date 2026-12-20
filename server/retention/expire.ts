import { hasLearning } from "../store/learning.ts";
import { localDay } from "./day.ts";
import type { DatabaseSync } from "node:sqlite";
export function expire(db: DatabaseSync, now: number) {
  db.prepare("DELETE FROM capture_activity WHERE day < ?").run(
    localDay(now, -29),
  );
  const before = now - 30 * 86400000;
  if (hasLearning(db))
    db.prepare("DELETE FROM lesson_candidates WHERE created<=?").run(before);
  db.prepare(
    "DELETE FROM records WHERE kind IN ('prompt','tool','stop') AND created<=?",
  ).run(before);
  db.prepare("DELETE FROM deliveries WHERE received<=?").run(before);
}
