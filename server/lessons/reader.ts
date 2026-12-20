import { identity } from "../projects/identity.ts";
import { learningEpoch } from "../projects/learning.ts";
import { authorize } from "../sessions/offer.ts";
import { selection } from "../store/selection.ts";
import type { Store } from "../store/access.ts";
import type { Source } from "./source.ts";
export function reader(s: Store, binding: Source) {
  const { owner, epoch, grant, task, version } = binding;
  if (!task || !epoch || learningEpoch(s, owner.project) !== epoch) return;
  authorize(s, owner, grant, task);
  const here = identity(owner.root);
  const head = selection(s.db, { tree: owner.tree, task });
  if (
    owner.tree !== here.tree ||
    owner.project !== here.project ||
    owner.root !== here.root ||
    head.version !== version ||
    !head.checkpoint
  )
    return;
  const saved = s.db
    .prepare(
      `SELECT r.revision FROM records r JOIN sessions u ON u.id=r.session
   WHERE r.id=? AND r.kind='checkpoint' AND r.status IN ('ready','interrupted')
     AND u.tree=? AND u.root=? AND u.task=?`,
    )
    .get(head.checkpoint, owner.tree, owner.root, task);
  if (!saved) return;
  return {
    ...here,
    checkpoint: head.checkpoint,
    savedRevision: saved.revision,
  };
}
