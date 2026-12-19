import { details } from "../decisions/checkpoint.ts";
import { preview } from "../retrieval/history.ts";
import type { Scope } from "../sessions/bind.ts";
import type { Store } from "../store/access.ts";

export function current(
  s: Store,
  scope: Scope,
  revision: string,
  id: string | null,
) {
  if (id === null) return null;
  const item = preview(s, scope, revision, id);
  if (item.status !== "ready" && item.status !== "interrupted")
    throw Error("Unavailable handoff");
  const value = details(item.details);
  return { item, content: value.content };
}
