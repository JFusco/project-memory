import { identity } from "../projects/identity.ts";
import { learningEpoch } from "../projects/learning.ts";
import type { Store } from "../store/access.ts";
import { selection } from "../store/selection.ts";
import type { Connection } from "../sessions/connection.ts";
import { authorize } from "../sessions/offer.ts";
import { current } from "../handoffs/current.ts";
import type { Observation } from "./contract.ts";

// Derived by the host from a live connection and its last successful save.
// None of these values are accepted in an observation.
export type Source = {
  owner: Connection;
  grant: string | undefined;
  epoch: string | undefined;
  task: string;
  version: number;
};

export function source(s: Store, context: Source, report: Observation) {
  const { owner: c, task, version, grant, epoch } = context;
  if (!epoch || learningEpoch(s, c.project) !== epoch) return;
  authorize(s, c, grant, task);
  const here = identity(c.root);
  if (
    here.project !== c.project ||
    here.tree !== c.tree ||
    here.root !== c.root
  )
    return;
  const scope = { tree: c.tree, task };
  const head = selection(s.db, scope);
  if (!head.checkpoint || head.version !== version) return;
  // Only the writer of a recent, post-consent checkpoint can report it.
  if (
    !s.db
      .prepare(
        `SELECT 1 FROM records r, lesson_policy p WHERE r.id=? AND r.session=?
    AND r.created>p.opened AND r.created BETWEEN ? AND ? AND r.corrected IS NULL
    AND r.status='ready' AND r.revision=?`,
      )
      .get(head.checkpoint, c.id, s.now - 3600000, s.now, here.revision)
  )
    return;
  const selected = current(s, scope, here.revision, head.checkpoint);
  if (!selected) return;
  const { failed, decision, verification } = selected.item.details;
  if (
    failed !== report.failed ||
    decision !== report.resolution ||
    verification !== report.reportedCheck ||
    failed === decision
  )
    return;
  return { checkpoint: head.checkpoint, revision: here.revision };
}
