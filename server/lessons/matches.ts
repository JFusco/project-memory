import { origin } from "./evaluation/origin.ts";
import { hasProofs } from "../store/proof.ts";
import type { Store } from "../store/access.ts";
import type { Signal } from "./contract.ts";
import { reader } from "./reader.ts";
import { ruleIdentity, type Rule } from "./rule.ts";
import type { Source } from "./source.ts";

type Earlier = {
  source: string;
  checked: number;
  revision: string;
  remedy: string;
  rule: Rule;
  measure: Rule["measure"];
};

// Return only host rules and internal identities. The source prose and
// the earlier task's private handoff never participate in recall.
export function matches(
  s: Store,
  binding: Source,
  query: Signal,
  rules: readonly Rule[],
  observing = false,
) {
  const here = reader(s, binding);
  if (!here) return;
  const direct = new Set<string>();
  const earlier = new Map<string, Earlier>();
  const available = hasProofs(s.db);
  if (!available && !observing) return { here, direct, earlier };
  const catalog = new Map<string, Rule>();
  const problems = new Set<string>(),
    ambiguous = new Set<string>();
  for (const rule of rules) {
    if (rule.operation !== query.operation || rule.symptom !== query.symptom)
      continue;
    const id = ruleIdentity(rule);
    if (!id) continue;
    if (problems.has(id.problem)) ambiguous.add(id.problem);
    problems.add(id.problem);
    catalog.set(id.remedy, rule);
  }
  const rows = available
    ? s.db
        .prepare(
          `SELECT p.source,p.checked,p.problem,p.remedy,r.revision,u.task,u.tree,u.root FROM lesson_proofs p
     JOIN lesson_candidates c USING(source)
     JOIN records r ON r.id=c.source JOIN sessions u ON u.id=r.session
     WHERE c.operation=? AND c.symptom=? AND p.disputed=0 AND p.checked BETWEEN c.created AND ?
       AND r.kind='checkpoint' AND r.corrected IS NULL AND r.status='ready'
       AND (r.revision=? OR (u.tree=? AND u.root=?))
     ORDER BY (r.revision=?) DESC,p.remedy,p.checked DESC,p.source LIMIT 200`,
        )
        .all(
          query.operation,
          query.symptom,
          s.now,
          here.revision,
          here.tree,
          here.root,
          here.revision,
        )
    : [];
  for (const row of rows) {
    const { source, checked, remedy, revision, problem } = row;
    if (typeof remedy !== "string") continue;
    const rule = catalog.get(remedy);
    if (!rule) continue;
    if (revision === here.revision) direct.add(rule.hint);
    else if (
      here.savedRevision === here.revision &&
      rule.recheckOnRecall === true &&
      typeof revision === "string" &&
      typeof source === "string" &&
      typeof checked === "number" &&
      typeof problem === "string" &&
      !ambiguous.has(problem) &&
      !direct.has(rule.hint) &&
      !earlier.has(remedy)
    )
      earlier.set(remedy, {
        source,
        checked,
        remedy,
        revision,
        rule,
        measure: rule.measure,
      });
    if (direct.size + earlier.size === 3) break;
  }
  return {
    here,
    direct,
    earlier,
    origin: observing
      ? origin(rows, binding, query, rules, catalog)
      : undefined,
  };
}
