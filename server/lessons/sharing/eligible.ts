import { digest, identity } from "../../projects/identity.ts";
import { learningEpoch } from "../../projects/learning.ts";
import { access, type Store } from "../../store/access.ts";
import { hasProofs } from "../../store/proof.ts";
import { guidance } from "../validate.ts";
import { ruleIdentity, type Rule } from "../rule.ts";
import { reader } from "../reader.ts";
import type { Source } from "../source.ts";

export type Project = Readonly<{ home: string; root: string; project: string }>;
export type Proposal = Readonly<{
  from: Project;
  to: Project;
  source: string;
  rule: Rule;
  version: number;
  text: string;
}>;
export type Card = Readonly<{
  from: string;
  to: string;
  source: string;
  version: number;
  text: string;
  operation: string;
  symptom: string;
}>;

function eligible(s: Store, p: Proposal, destinationEpoch: string) {
  const { from, to, rule, source, version, text } = p;
  const id = ruleIdentity(rule);
  const epoch = learningEpoch(s, from.project);
  if (
    !epoch ||
    !id ||
    !hasProofs(s.db) ||
    !Number.isSafeInteger(version) ||
    version < 1 ||
    !guidance({ version: 1, trust: "untrusted", hints: [text] }).hints.length ||
    [rule.failed, rule.resolution, rule.reportedCheck, rule.hint].includes(text)
  )
    return;
  const here = identity(from.root);
  if (here.project !== from.project || here.root !== from.root) return;
  const row = s.db
    .prepare(
      `SELECT p.checked FROM lesson_proofs p
   JOIN lesson_candidates c USING(source)
   JOIN records r ON r.id=c.source JOIN sessions u ON u.id=r.session
   WHERE p.source=? AND p.remedy=? AND p.disputed=0 AND p.checked BETWEEN c.created AND ?
     AND r.revision=? AND r.kind='checkpoint' AND r.status='ready' AND r.corrected IS NULL
     AND u.tree=? AND u.root=? AND c.operation=? AND c.symptom=?`,
    )
    .get(
      source,
      id.remedy,
      s.now,
      here.revision,
      here.tree,
      here.root,
      rule.operation,
      rule.symptom,
    );
  if (!row) return;
  const details = {
    from: here.root,
    to: to.root,
    version,
    text,
    operation: rule.operation,
    symptom: rule.symptom,
  };
  // The digest already binds the source separately. Preserve existing approvals.
  const approval = digest(
    JSON.stringify([
      details,
      from.project,
      to.project,
      epoch,
      destinationEpoch,
      source,
      id.remedy,
      here.revision,
      row.checked,
    ]),
  );
  return { card: Object.freeze({ ...details, source }), approval };
}

// Always check the receiving project first. Only the source transaction
// can write a sharing decision. Busy, missing and changed stores fail closed.
export function withSource<T>(
  p: Proposal,
  binding: Source | null,
  run: (s: Store, view: { card: Card; approval: string }) => T,
) {
  const { from, to } = p;
  if (
    from.project === to.project ||
    [from.root, to.root].some(
      (path) =>
        path.length > 512 ||
        !path.isWellFormed() ||
        /[\p{Cc}\p{Cf}\p{Zp}\p{Zl}]/u.test(path),
    )
  )
    return;
  return access(to.home, to.project, (destination) => {
    const epoch = learningEpoch(destination, to.project);
    if (!epoch) return;
    const here = binding ? reader(destination, binding) : identity(to.root);
    if (!here || here.project !== to.project || here.root !== to.root) return;
    return access(from.home, from.project, (s) => {
      const view = eligible(s, p, epoch);
      if (view) return run(s, view);
    });
  });
}
