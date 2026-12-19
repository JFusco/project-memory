import { updateSelection } from "../store/selection.ts";
import type { Store } from "../store/access.ts";
import type { Scope } from "../sessions/bind.ts";
import { preview } from "../retrieval/history.ts";
import { policy } from "../store/access.ts";
export function claim(
  s: Store,
  scope: Scope,
  revision: string,
  id: unknown,
  actor: string,
) {
  const item = preview(s, scope, revision, id);
  if (
    !policy(s).enabled ||
    s.db
      .prepare(
        "UPDATE records SET status='claimed',claimed=? WHERE id=? AND status IN ('ready','interrupted')",
      )
      .run(actor, item.id).changes !== 1
  )
    throw Error("Unavailable handoff");
  updateSelection(s.db, scope, item.id, null);
  return { ...item, status: "claimed" };
}
