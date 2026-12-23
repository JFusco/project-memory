import { type Store } from "../../store/access.ts";
import { learningEpoch } from "../../projects/learning.ts";
import { hasInbox } from "../../store/inbox.ts";
import { draftProposal } from "../validate.ts";
import type { DraftScope } from "../draft.ts";
import { inboxCard } from "./card.ts";
import { awaitingReview } from "./pending.ts";
import { alreadySaved, insertPrivateLesson } from "./save.ts";
import { containsSavedText } from "./saved.ts";
import type { InboxScope } from "./scope.ts";

// The caller owns the transaction and the one human decision. No proposal
// is consumed here, even if an existing pending copy has identical text.
export function confirmPrivateLesson(
  s: Store,
  scope: InboxScope,
  revision: string,
  original: unknown,
  edited: unknown,
  verifyApprovals: () => void,
) {
  if (
    !s.db.isTransaction ||
    !hasInbox(s.db) ||
    !scope.epoch ||
    learningEpoch(s, scope.project) !== scope.epoch
  )
    throw Error("Unavailable selection");
  const context = { ...scope, revision };
  const incoming = inboxCard(context, original);
  const approved = reviewedWording(context, edited);
  if (!incoming || !approved) throw Error("Invalid lesson");
  verifyApprovals();
  const keys = new Set([incoming.key, approved.key]);
  for (const key of keys) {
    if (alreadySaved(s, scope, key) || awaitingReview(s, scope, key))
      throw Error("Already present");
  }
  if (containsSavedText(s, scope, revision, keys))
    throw Error("Already present");
  insertPrivateLesson(s, scope, incoming.key, approved.card);
  verifyApprovals();
}

// A save must preserve the displayed edit, including spacing. Validate the
// same way before native acceptance and again in the project transaction.
export function reviewedWording(context: DraftScope, edited: unknown) {
  const approved = inboxCard(context, edited);
  if (!approved) return;
  const wording = draftProposal(edited);
  if (
    wording &&
    approved.card.problem === wording.problem &&
    approved.card.fix === wording.fix &&
    approved.card.check === wording.check
  )
    return approved;
}
