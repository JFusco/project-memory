import { identity } from "../projects/identity.ts";
import { learningEpoch } from "../projects/learning.ts";
import { authorize } from "../sessions/offer.ts";
import type { Store } from "../store/access.ts";
import { hasProofs } from "../store/proof.ts";
import { selection } from "../store/selection.ts";
import { guidance, signal } from "./validate.ts";
import { ruleIdentity, type Rule } from "./rule.ts";
import type { Source } from "./source.ts";

// The trusted host supplies the same reviewed catalog on every read.
// Only static hint text is projected, never stored task content.
export function recall(
  s: Store,
  binding: Source,
  raw: unknown,
  rules: readonly Rule[],
) {
  const match = signal(raw);
  const { owner, epoch, grant, task, version } = binding;
  if (
    !match ||
    !task ||
    !epoch ||
    !hasProofs(s.db) ||
    learningEpoch(s, owner.project) !== epoch
  )
    return guidance(null);
  authorize(s, owner, grant, task);
  const here = identity(owner.root);
  const head = selection(s.db, { tree: owner.tree, task });
  if (
    owner.tree !== here.tree ||
    owner.project !== here.project ||
    owner.root !== here.root ||
    head.version !== version ||
    !head.checkpoint ||
    !s.db
      .prepare(
        `SELECT 1 FROM records r JOIN sessions u ON u.id=r.session
   WHERE r.id=? AND r.kind='checkpoint' AND r.status IN ('ready','interrupted')
     AND u.tree=? AND u.root=? AND u.task=?`,
      )
      .get(head.checkpoint, owner.tree, owner.root, task)
  )
    return guidance(null);
  const catalog = new Map<string, string>();
  for (const rule of rules) {
    if (rule.operation !== match.operation || rule.symptom !== match.symptom)
      continue;
    const id = ruleIdentity(rule);
    if (id) catalog.set(id.remedy, rule.hint);
  }
  const rows = s.db
    .prepare(
      `SELECT DISTINCT p.remedy FROM lesson_proofs p
   JOIN lesson_candidates c USING(source)
   JOIN records r ON r.id=c.source
   WHERE c.operation=? AND c.symptom=? AND p.disputed=0 AND p.checked BETWEEN c.created AND ?
     AND r.revision=? AND r.corrected IS NULL AND r.status='ready'
   ORDER BY p.remedy LIMIT 200`,
    )
    .all(match.operation, match.symptom, s.now, here.revision);
  const hints = new Set<string>();
  for (const row of rows) {
    const hint = catalog.get(String(row.remedy));
    if (hint) hints.add(hint);
    if (hints.size === 3) break;
  }
  return guidance({ version: 1, trust: "untrusted", hints: [...hints] });
}
