import type { TestContext } from "node:test";
import { proofFixture, rule, signal } from "../proof.ts";
import {
  approveShare,
  revokeShare,
} from "../../../../server/lessons/sharing/review.ts";
import { readShare } from "../../../../server/lessons/sharing/read.ts";
import type { Proposal } from "../../../../server/lessons/sharing/eligible.ts";
import type { Store } from "../../../../server/store/access.ts";

export const layout = (s: Store) =>
  s.db.prepare("PRAGMA user_version").get()?.user_version;
export const project = ({ home, repo }: ReturnType<typeof proofFixture>) => ({
  home,
  root: repo.root,
  project: repo.project,
});
export const grants = (s: Store) =>
  s.db.prepare("SELECT count(*) AS n FROM lesson_shares").get()?.n;
export const empty = { version: 1, trust: "untrusted", hints: [] };

export function sharing(t: TestContext) {
  const a = proofFixture(t),
    b = proofFixture(t);
  a.submit();
  a.verify();
  const p: Proposal = {
    from: project(a),
    to: project(b),
    source: a.source,
    rule,
    version: 1,
    text: "Reconcile paginated imports against the source total.",
  };
  const expected = { ...empty, hints: [p.text] };
  const read = (patch: Partial<Proposal> = {}) =>
    readShare({ ...p, ...patch }, b.bound, signal);
  const approve = () => approveShare(p, () => true);
  const revoke = () => revokeShare(p.from, p.source, p.to.project);
  return { a, b, p, expected, read, approve, revoke };
}
