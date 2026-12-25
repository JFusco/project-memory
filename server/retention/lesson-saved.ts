import type { InboxScope } from "../lessons/inbox/scope.ts";
import type { Store } from "../store/access.ts";

export function forgetSaved(
  { db, now }: Store,
  { tree, root, epoch }: InboxScope,
  id: string,
  token: string,
  reported: boolean,
) {
  if (!db.isTransaction) throw Error("Forget unavailable");
  if (reported) {
    const marker = db
      .prepare("INSERT INTO lesson_suppression(id,forgotten) VALUES(?,?)")
      .run(id, now);
    if (marker.changes !== 1) throw Error("Forget unavailable");
  }
  const result = db
    .prepare(
      "DELETE FROM lesson_saved WHERE id=? AND token=? AND epoch=? AND tree=? AND root=?",
    )
    .run(id, token, epoch, tree, root);
  if (result.changes !== 1) throw Error("Stale save");
}
