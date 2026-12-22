import type { Identity } from "../projects/identity.ts";
import { learningEpoch } from "../projects/learning.ts";
import { cutoff } from "../retention/expire.ts";
import type { Store } from "../store/access.ts";
import { hasLearning } from "../store/learning.ts";
import { hasProofs } from "../store/proof.ts";
import { retainedReports, retainedWhere } from "./retained.ts";

function time(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= 8640000000000000
  );
}

export function lessonChanges(s: Store, repo: Identity, since: unknown) {
  const { db, now } = s;
  if (!time(now) || (since !== undefined && !time(since))) throw Error();
  if (!hasLearning(db)) throw Error("Unsupported");
  if (!learningEpoch(s, repo.project)) throw Error("Learning unavailable");
  const opened = db
    .prepare("SELECT opened FROM lesson_policy WHERE id=1")
    .get()?.opened;
  if (!time(opened)) throw Error();
  const compare = since !== undefined && since < now && since > opened;
  const proofs = hasProofs(db);
  // A dispute can change without a newer check. Count its current state
  // independently, even when the original check time cannot be trusted.
  const counts = db
    .prepare(
      `
    SELECT count(*) AS total,
      count(*) FILTER (WHERE c.created > $start) AS reports,
      ${
        proofs
          ? `count(*) FILTER (WHERE p.checked >= c.created
        AND p.checked > $start AND p.checked <= $end) AS checks,
        count(*) FILTER (WHERE p.disputed=1) AS disputes`
          : "0 AS checks, 0 AS disputes"
      }
    ${retainedReports}
    ${proofs ? "LEFT JOIN lesson_proofs p ON p.source=c.source" : ""}
    WHERE u.tree=$tree AND u.root=$root AND c.created <= $end AND ${retainedWhere}
  `,
    )
    .get(
      { $start: since ?? now, $end: now, $tree: repo.tree, $root: repo.root },
      cutoff(now),
    );
  if (
    !counts ||
    typeof counts.total !== "number" ||
    counts.total > 200 ||
    typeof counts.reports !== "number" ||
    typeof counts.checks !== "number" ||
    typeof counts.disputes !== "number"
  )
    throw Error();
  return {
    sampledAt: now,
    newReports: compare ? counts.reports : null,
    newChecks: compare ? counts.checks : null,
    disputedTotal: counts.disputes,
  };
}
