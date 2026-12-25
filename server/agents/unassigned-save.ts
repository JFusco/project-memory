import type { InboxScope } from "../lessons/inbox/scope.ts";
import { confirmPrivateLesson } from "../lessons/inbox/confirm.ts";
import { confirmedWriters } from "../projects/confirmed-writers.ts";
import { physicalFiles } from "../store/file.ts";
import { withRoster } from "../store/proposal-roster.ts";
import { lessonTransaction } from "../store/lesson-transaction.ts";
import type { lessonDestination } from "./lesson-selection.ts";
import { revalidate, type OfferedDraft } from "../lessons/desktop/preview.ts";
import { retireDraft } from "../lessons/desktop/retire.ts";
import { cutoff } from "../retention/expire.ts";

type Decision = {
  directory: string;
  installationIdentity: string;
  target: ReturnType<typeof lessonDestination>;
  scope: InboxScope;
  destinationId: string;
  original: unknown;
  edited: unknown;
  fresh: () => number;
  host: { live: () => boolean; accept: () => boolean };
  committing: () => void;
  queued?: OfferedDraft;
};

// Both the initial single-project decision and the durable Desktop review
// use the same installation reservation, human gate and private insertion.
export function saveUnassigned(input: Decision) {
  const {
    directory,
    installationIdentity,
    target,
    scope,
    destinationId,
    original,
    edited,
    fresh,
    host,
    committing,
    queued,
  } = input;
  const {
    repo: { project, revision },
    home,
    expected,
    confirm,
  } = target;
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
      (s, q) => {
        const sameDestination = () => {
          if (confirm(s).destinationId !== destinationId) throw Error("Stale");
          verify();
        };
        const same = () => {
          sameDestination();
          if (queued) {
            if (!q || q.schema !== "queue") throw Error("Missing queue");
            revalidate(q, queued, fresh());
          }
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
        if (!queued || !q) return;
        retireDraft(q, queued, "saved", fresh);
        return () => {
          sameDestination();
          approvals();
          if (queued.created <= cutoff(fresh())) throw Error("Stale");
          q.verify();
        };
      },
      committing,
      queued ? directory : undefined,
    );
  });
}
