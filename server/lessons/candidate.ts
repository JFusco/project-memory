import { digest } from "../projects/identity.ts";
import type { Store } from "../store/access.ts";
import { source, type Source } from "./source.ts";
import { observation, receipt } from "./validate.ts";

const skipped = receipt({ version: 1, status: "skipped" });

// Run inside the caller's authorized transaction. A database error must
// escape to access() so partial writes cannot be committed.
export function recordCandidate(s: Store, binding: Source, raw: unknown) {
  const report = observation(raw);
  if (!report) return skipped;
  const target = source(s, binding, report);
  if (!target) return skipped;
  const key = attemptKey(binding, target.revision, report.attemptId);
  const { operation, symptom } = report;
  const prior = s.db
    .prepare("SELECT * FROM lesson_candidates WHERE attempt=? OR source=?")
    .all(key, target.checkpoint);
  if (prior.length) {
    const [row] = prior;
    return prior.length === 1 &&
      row.attempt === key &&
      row.source === target.checkpoint &&
      row.operation === operation &&
      row.symptom === symptom
      ? receipt({ version: 1, status: "duplicate" })
      : skipped;
  }
  const limit = s.db.prepare(`UPDATE lesson_policy SET
      used=CASE WHEN window<=? THEN 1 ELSE used+1 END,
      window=CASE WHEN window<=? THEN ? ELSE window END
    WHERE id=1 AND window<=? AND (window<=? OR used<20)
    AND (SELECT count(*) FROM lesson_candidates)<200`);
  const hour = s.now - 3600000;
  if (!limit.run(hour, hour, s.now, s.now, hour).changes) return skipped;
  s.db
    .prepare("INSERT INTO lesson_candidates VALUES(?,?,?,?,?)")
    .run(target.checkpoint, key, operation, symptom, s.now);
  return receipt({ version: 1, status: "candidate" });
}

export function attemptKey(
  binding: Source,
  revision: string,
  attemptId: string,
) {
  return digest(
    JSON.stringify([binding.owner.tree, binding.task, revision, attemptId]),
  );
}
