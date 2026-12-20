import { access, type Store } from "../store/access.ts";
import { attemptKey } from "./candidate.ts";
import { source, type Source } from "./source.ts";
import { observation } from "./validate.ts";
import { ruleIdentity, type Rule } from "./rule.ts";
import { recordProof } from "./record-proof.ts";
import type { Observation } from "./contract.ts";

function retained(s: Store, binding: Source, report: Observation) {
  const row = source(s, binding, report);
  if (!row) return;
  const attempt = attemptKey(binding, row.revision, report.attemptId);
  if (
    !s.db
      .prepare(
        `SELECT 1 FROM lesson_candidates
   WHERE source=? AND attempt=? AND operation=? AND symptom=? AND created<=?`,
      )
      .get(row.checkpoint, attempt, report.operation, report.symptom, s.now)
  )
    return;
  return row;
}

// Called by the trusted host only. The host supplies a reviewed rule and
// independently reproduces both methods outside the store transaction.
// The fresh object identity keeps results from a previous run out.
export function verifyLesson(
  home: string,
  binding: Source,
  raw: unknown,
  rule: Rule,
  live: () => void = () => {},
) {
  const report = observation(raw);
  if (!report) return;
  const id = ruleIdentity(rule);
  if (
    !id ||
    rule.operation !== report.operation ||
    rule.symptom !== report.symptom ||
    rule.failed !== report.failed ||
    rule.resolution !== report.resolution ||
    rule.reportedCheck !== report.reportedCheck
  )
    return;
  const bound = Object.freeze({ ...binding });
  const { project, tree, root } = bound.owner;
  const first = access(home, project, (s) => {
    live();
    return retained(s, bound, report);
  });
  if (!first) return;
  const target = Object.freeze({
    ...first,
    project,
    tree,
    root,
    task: bound.task,
  });
  const result = rule.measure(target);
  if (
    !result ||
    result.target !== target ||
    ruleIdentity(rule)?.remedy !== id.remedy
  )
    return;
  const { expected, before, after } = result;
  if (![expected, before, after].every(Number.isSafeInteger)) return;
  return access(home, project, (s) => {
    live();
    const current = retained(s, bound, report);
    if (
      !current ||
      current.checkpoint !== first.checkpoint ||
      current.revision !== first.revision
    )
      return;
    const status = recordProof(
      s,
      first.checkpoint,
      id,
      before !== expected && after === expected,
    );
    live();
    return status;
  });
}
