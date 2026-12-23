import { types } from "node:util";
import { draftProposal } from "../lessons/validate.ts";
import { uuid } from "../lessons/inbox/card.ts";
import { reviewDraft } from "../lessons/draft.ts";
import {
  confirmPrivateLesson,
  reviewedWording,
} from "../lessons/inbox/confirm.ts";
import { sample } from "../lessons/inbox/scope.ts";
import { cutoff } from "../retention/expire.ts";
import { confirmedWriters } from "../projects/confirmed-writers.ts";
import { read } from "../store/read.ts";
import { physicalFiles, withRoster } from "../store/proposal-roster.ts";
import { lessonTransaction } from "../store/lesson-transaction.ts";
import { lessonDestination } from "./lesson-selection.ts";
import { panelChoice, type PanelItem } from "./lesson-panel.ts";

type Selection = Parameters<typeof lessonDestination>[0];
type Offer = Readonly<{
  destinationId: string;
  revision: string;
  created: number;
  ref: string;
  draft: unknown;
}>;
type Display = Omit<
  PanelItem,
  "kind" | "agents" | "measurement" | "hintOptIn"
> & {
  kind: "unassigned";
  revision: string;
  arrivalRevision: string;
};
type Host = {
  installation: () => string;
  present: (item: Display) => unknown;
  // Revalidates the draft and permission even after cancellation has lost.
  current: (offer: Offer) => boolean;
  live: () => boolean;
  accept: () => boolean;
};

function decision(raw: unknown) {
  const choice = panelChoice(raw, "pending");
  if (!choice || choice.action === "dismiss") return;
  if (choice.action !== "save" || "claim" in choice)
    throw Error("Invalid decision");
  const { operation, symptom, problem, fix, check } = choice;
  return { version: 1, operation, symptom, problem, fix, check };
}

// Internal only. The host supplies a private snapshot, never a dashboard
// request. The editor runs without an installation or project reservation.
export async function reviewUnassigned(
  selected: Selection,
  entry: Offer,
  host: Host,
  clock: () => number = Date.now,
) {
  let committing = false;
  try {
    const target = lessonDestination(selected);
    const { repo, home, expected, confirm } = target;
    const { project, tree, revision } = repo;
    const { draft: raw, ...snapshot } = entry;
    const draft = !types.isProxy(raw) && draftProposal(raw);
    if (!draft) throw Error("Invalid lesson");
    const offer = Object.freeze({ ...snapshot, draft });
    if (typeof offer.ref !== "string" || !uuid.test(offer.ref))
      throw Error("Stale");
    const directory = host.installation();
    const installationIdentity = physicalFiles(directory);
    let last = 0;
    function fresh() {
      const now = sample(clock);
      if (
        now < last ||
        !Number.isSafeInteger(offer.created) ||
        offer.created < 0 ||
        offer.created > now ||
        offer.created <= cutoff(now) ||
        host.current(offer) !== true
      )
        throw Error("Stale");
      last = now;
      return now;
    }
    if (host.live() !== true) throw Error("Cancelled");
    const { scope, destinationId } = read(home, project, confirm, fresh());
    if (destinationId !== offer.destinationId) throw Error("Stale");
    const context = { project, tree, revision, epoch: scope.epoch };
    const valid = reviewDraft(
      { ...context, revision: offer.revision },
      offer.draft,
    );
    if (!valid || typeof valid === "string") throw Error("Invalid lesson");
    const { operation, symptom, problem, fix, check } = valid.card;
    const original = { version: 1, operation, symptom, problem, fix, check };
    fresh();
    if (host.live() !== true) throw Error("Cancelled");
    const edited = decision(
      await host.present({
        kind: "unassigned",
        project: repo.name,
        checkout: repo.root,
        folder: home,
        revision,
        arrivalRevision: offer.revision,
        sameRevision: revision === offer.revision,
        operation,
        symptom,
        problem,
        fix,
        check,
      }),
    );
    if (!edited || host.live() !== true) return { state: "cancelled" };
    if (!reviewedWording(context, edited)) return { state: "invalid-edit" };
    fresh();
    withRoster(directory, false, (lock) => {
      function verify() {
        expected();
        if (physicalFiles(directory) !== installationIdentity)
          throw Error("Roster changed");
        lock.verify();
        fresh();
      }
      lessonTransaction(
        home,
        project,
        verify,
        fresh,
        (s) => {
          const same = () => {
            if (confirm(s).destinationId !== destinationId)
              throw Error("Stale");
            verify();
          };
          same();
          if (host.live() !== true || host.accept() !== true)
            throw Error("Cancelled");
          const approvals = confirmedWriters(directory, lock, scope, s);
          const verifyDecision = () => {
            approvals();
            same();
          };
          confirmPrivateLesson(
            s,
            scope,
            revision,
            original,
            edited,
            verifyDecision,
          );
        },
        () => {
          committing = true;
        },
      );
    });
    return { state: "saved" };
  } catch (error) {
    if (committing) return { state: "uncertain" };
    const reason = error instanceof Error && error.message;
    if (reason === "Cancelled") return { state: "cancelled" };
    if (reason === "Already present") return { state: "duplicate" };
    return { state: "unavailable" };
  }
}
