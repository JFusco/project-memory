import { learningEpoch } from "../../projects/learning.ts";
import { hasInbox } from "../../store/inbox.ts";
import { read } from "../../store/read.ts";
import type { LessonDraft } from "../draft.ts";
import { inboxFull } from "./capacity.ts";
import { pendingGroups } from "./pending.ts";
import { currentCheckout, sample, selected, type InboxScope } from "./scope.ts";

// Only the local operator may receive a decision token or read pending text.
export function previewInbox(
  scope: InboxScope,
  clock: () => number = Date.now,
) {
  try {
    const { project, epoch } = scope;
    return read(selected(scope), project, (s) => {
      const revision = currentCheckout(scope);
      const current = learningEpoch(s, project);
      const pending: { token: string; card: LessonDraft["card"] }[] = [];
      if (!current) return { pending, withheld: 0, full: false };
      if (current !== epoch) return;
      if (!hasInbox(s.db)) return { pending, withheld: 0, full: false };
      const now = sample(clock);
      const { groups, withheld } = pendingGroups({ ...s, now }, scope);
      for (const [{ token, card }] of groups.values())
        pending.push({ token, card });
      if (currentCheckout(scope) !== revision) return;
      return { pending, withheld, full: inboxFull(s.db, now) };
    });
  } catch {
    return;
  }
}
