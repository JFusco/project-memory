import { supportedSender } from "../../projects/proposal-routes.ts";
import { forgetSaved } from "../../retention/lesson-saved.ts";
import type { Store } from "../../store/access.ts";
import {
  inventoryHintClaim,
  isInventoryClaim,
  type InventoryClaim,
} from "./provenance.ts";
import { inboxCard } from "./card.ts";
import { dismissGroup } from "./dismiss.ts";
import { reviewTargets, type ReviewKind } from "./review.ts";
import { alreadySaved, saveReviewed } from "./save.ts";
import type { InboxScope } from "./scope.ts";

// A Grok contribution can have an unverified source. Keep prior opt-ins
// intact, but require every contributor to qualify for a new one.
function hintRecipient(agent: string) {
  return (agent === "claude" || agent === "codex") && supportedSender(agent);
}

export type LessonChoice =
  | {
      action: "save";
      claim?: InventoryClaim;
      operation?: string;
      symptom?: string;
      problem: string;
      fix: string;
      check: string;
    }
  | { action: "dismiss" }
  | { action: "forget" };

// Only the trusted native decision adapter may supply a choice. Rebuild the
// currently eligible page before acting. Let any error roll back the operation.
export function decideLesson(
  s: Store,
  scope: InboxScope,
  revision: string,
  kind: ReviewKind,
  page: number,
  ref: string,
  choice: LessonChoice,
): "done" | "stale" | "blocked" | "invalid-edit" {
  const view = reviewTargets(s, scope, revision, kind, page);
  const target = view?.targets.find(({ item }) => item.ref === ref);
  if (!target) return "stale";
  const { item, key, token, group } = target;
  if (kind === "saved") {
    if (choice.action !== "forget") return "stale";
    forgetSaved(s, scope, key, token, target.receipt !== undefined);
    return "done";
  }
  if (!group) return "stale";
  if (item.blocked) return "blocked";
  if (choice.action === "dismiss")
    return dismissGroup(s, scope, group) ? "done" : "stale";
  if (choice.action !== "save" || alreadySaved(s, scope, key)) return "stale";
  const {
    operation = item.operation,
    symptom = item.symptom,
    problem,
    fix,
    check,
  } = choice;
  const edited = inboxCard(
    { ...scope, revision },
    { version: 1, operation, symptom, problem, fix, check },
  );
  if (!edited) return "invalid-edit";
  if (
    choice.claim !== undefined &&
    (!isInventoryClaim(choice.claim) ||
      (choice.claim === inventoryHintClaim &&
        (!item.agents.length || !item.agents.every(hintRecipient))) ||
      item.sameRevision !== true ||
      edited.card.operation !== "test" ||
      edited.card.symptom !== "incomplete-result")
  )
    return "invalid-edit";
  return saveReviewed(s, scope, group, edited.card, choice.claim)
    ? "done"
    : "stale";
}
