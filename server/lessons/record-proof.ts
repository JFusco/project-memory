import type { Store } from "../store/access.ts";
import { initializeProofs } from "../store/proof.ts";

// Repeats never add weight. A failed comparison or incompatible method
// suspends every matching problem in this project, including earlier wins.
export function recordProof(
  s: Store,
  source: string,
  id: { problem: string; method: string; remedy: string },
  passed: boolean,
) {
  initializeProofs(s.db);
  const { problem, method, remedy } = id;
  const conflict =
    !passed ||
    !!s.db
      .prepare(
        `SELECT 1 FROM lesson_proofs
 WHERE problem=? AND (disputed=1 OR method<>?)`,
      )
      .get(problem, method);
  s.db
    .prepare(
      `INSERT INTO lesson_proofs VALUES(?,?,?,?,?,?)
   ON CONFLICT(source) DO UPDATE SET remedy=excluded.remedy, checked=excluded.checked
   WHERE excluded.disputed=0 AND lesson_proofs.disputed=0
     AND lesson_proofs.method=excluded.method AND lesson_proofs.remedy<>excluded.remedy`,
    )
    .run(source, problem, method, remedy, Number(conflict), s.now);
  if (conflict)
    s.db
      .prepare("UPDATE lesson_proofs SET disputed=1 WHERE problem=?")
      .run(problem);
  return conflict ? "disputed" : "verified";
}
