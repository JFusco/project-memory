import { updateSelection } from "../store/selection.ts";
import type { Store } from "../store/access.ts";
import type { Scope } from "../sessions/bind.ts";
import { preview } from "../retrieval/history.ts";
import { details } from "./checkpoint.ts";
import { randomUUID } from "node:crypto";
// Rotate the preview handle so stale tabs cannot claim a revised checkpoint.
export function correct(
  s: Store,
  scope: Scope,
  revision: string,
  id: unknown,
  data: unknown,
) {
  const item = preview(s, scope, revision, id);
  const replacement = randomUUID();
  const revised = details(data);
  const status =
    item.status === "claimed" || !Object.hasOwn(data as object, "interrupted")
      ? item.status
      : revised.status;
  s.db
    .prepare(
      "UPDATE records SET content=?,status=?,corrected=?,id=? WHERE id=?",
    )
    .run(revised.content, status, s.now, replacement, item.id);
  updateSelection(s.db, scope, item.id, replacement);
  return preview(s, scope, revision, replacement);
}
