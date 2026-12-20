import { randomUUID } from "node:crypto";
import { policy, type Store } from "../store/access.ts";
import { hasLearning, initializeLearning } from "../store/learning.ts";

// This generation stays inside the authorized host. Never return it to an agent.
export function learningEpoch(s: Store, project: string) {
  if (!s.db.isTransaction || !hasLearning(s.db)) return;
  return s.db
    .prepare(
      `SELECT epoch FROM lesson_policy WHERE id=1
    AND EXISTS (SELECT 1 FROM project WHERE id=? AND enabled=1)`,
    )
    .get(project)?.epoch as string | undefined;
}

// Trusted operator only. An existing project or client grant never implies opt-in.
export function setLearning(s: Store, project: string, enabled: boolean) {
  if (
    !s.db.isTransaction ||
    !policy(s).enabled ||
    typeof enabled !== "boolean" ||
    !s.db.prepare("SELECT 1 FROM project WHERE id=?").get(project)
  )
    throw Error("Learning unavailable");
  if (!enabled) {
    if (hasLearning(s.db)) s.db.exec("DELETE FROM lesson_policy");
    return;
  }
  initializeLearning(s.db);
  s.db
    .prepare("INSERT OR IGNORE INTO lesson_policy VALUES(1,?,?,?,0)")
    .run(randomUUID(), s.now, s.now);
}
