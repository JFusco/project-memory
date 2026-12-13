import type { Store } from "../store/access.ts";
import type { Scope } from "../sessions/bind.ts";
import { exact } from "../privacy/filter.ts";
export function forget(s: Store, scope: Scope, id: unknown) {
  const change = s.db
    .prepare(
      "DELETE FROM records WHERE id=? AND session IN (SELECT id FROM sessions WHERE tree=? AND task=?)",
    )
    .run(exact(id), scope.tree, scope.task);
  if (!change.changes) throw Error("Unknown record");
  return { forgotten: true };
}
