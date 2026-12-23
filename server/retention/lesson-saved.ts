import type { InboxScope } from "../lessons/inbox/scope.ts";
import type { Store } from "../store/access.ts";

export function forgetReviewed(
  { db }: Store,
  { tree, root, epoch }: InboxScope,
  id: string,
  token: string,
) {
  const result = db
    .prepare(
      "DELETE FROM lesson_saved WHERE id=? AND token=? AND epoch=? AND tree=? AND root=?",
    )
    .run(id, token, epoch, tree, root);
  if (result.changes !== 1) throw Error("Stale save");
}
