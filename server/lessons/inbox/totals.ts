import type { Store } from "../../store/access.ts";
import { hasInbox } from "../../store/inbox.ts";
import { pendingGroups } from "./pending.ts";
import { savedPage } from "./saved.ts";
import type { InboxScope } from "./scope.ts";

// Only inside a confirmed, read-only checkout snapshot. Never create review
// references, read Desktop drafts or export the cards used for validation.
export function inboxTotals(s: Store, scope: InboxScope, revision: string) {
  if (!hasInbox(s.db)) return { pending: null, saved: null };
  return {
    pending: pendingGroups(s, scope).groups.size,
    saved: savedPage(s, scope, revision, 0, 0).total,
  };
}
