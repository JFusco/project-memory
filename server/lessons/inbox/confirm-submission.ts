import { learningEpoch } from "../../projects/learning.ts";
import { membership } from "../../projects/proposal-membership.ts";
import { reservationTimeout } from "../../projects/reservation-timeout.ts";
import { readRoster } from "../../store/proposal-roster.ts";
import { read } from "../../store/read.ts";
import { inboxCard } from "./card.ts";
import type { proposalSender } from "./sender.ts";

export type SubmissionPreview = Readonly<{
  checkout: string;
  home: string;
  operation: string;
  symptom: string;
  problem: string;
  fix: string;
  check: string;
}>;

// Each snapshot ends before the operator is asked. A reply authorizes
// only the validated copy and the selection that was actually displayed.
export function confirmSubmission(
  directory: string,
  sender: ReturnType<typeof proposalSender>,
  binding: string,
  raw: unknown,
  confirm: (preview: SubmissionPreview) => boolean,
) {
  function snapshot() {
    const until = performance.now() + 2500;
    return readRoster(directory, (body) => {
      const live = sender(body, until);
      if (live.binding !== binding) throw Error("Approval changed");
      const { home, project, epoch } = live.origin;
      read(
        home,
        project,
        (s) => {
          if (
            learningEpoch(s, project) !== epoch ||
            membership(s, epoch, live.group).incomplete
          )
            throw Error("Approval unavailable");
        },
        Date.now(),
        until,
      );
      live.target.verify();
      reservationTimeout(until);
      return live.origin;
    });
  }
  const origin = snapshot();
  const validated = inboxCard(origin, raw);
  if (!validated) return;
  const { operation, symptom, problem, fix, check } = validated.card;
  const fields = { operation, symptom, problem, fix, check };
  const preview = Object.freeze({
    checkout: origin.root,
    home: origin.home,
    ...fields,
  });
  if (confirm(preview) !== true) return;
  if (snapshot().revision !== origin.revision) throw Error("Revision changed");
  return {
    revision: origin.revision,
    draft: Object.freeze({ version: 1, ...fields }),
  };
}
