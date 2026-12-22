import { learningEpoch } from "../../projects/learning.ts";
import { cutoff } from "../../retention/expire.ts";
import { hasInbox } from "../../store/inbox.ts";
import { read } from "../../store/read.ts";
import type { LessonDraft } from "../draft.ts";
import { inboxFull } from "./capacity.ts";
import { pendingRows, storedCard } from "./card.ts";
import { currentCheckout, sample, selected, type InboxScope } from "./scope.ts";

// Only the local operator may receive a decision token or read pending text.
export function previewInbox(
  scope: InboxScope,
  clock: () => number = Date.now,
) {
  try {
    const { project, tree, root, epoch } = scope;
    return read(selected(scope), project, (s) => {
      const revision = currentCheckout(scope);
      const current = learningEpoch(s, project);
      const pending: { token: string; card: LessonDraft["card"] }[] = [];
      if (!current) return { pending, withheld: 0, full: false };
      if (current !== epoch) return;
      if (!hasInbox(s.db)) return { pending, withheld: 0, full: false };
      const now = sample(clock);
      const seen = new Set<string>();
      let withheld = 0;
      const rows = s.db
        .prepare(pendingRows + " ORDER BY p.created,p.token")
        .all(epoch, tree, root, cutoff(now), now);
      for (const row of rows) {
        const item = storedCard(scope, row);
        if (!item) {
          withheld++;
          continue;
        }
        const { key, token, card } = item;
        if (!seen.has(key)) pending.push({ token, card });
        seen.add(key);
      }
      if (currentCheckout(scope) !== revision) return;
      return { pending, withheld, full: inboxFull(s.db, now) };
    });
  } catch {
    return;
  }
}
