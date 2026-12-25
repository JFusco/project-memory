import {
  confirmSubmission,
  type SubmissionPreview,
} from "./confirm-submission.ts";
import { proposalSender } from "./sender.ts";
import { membership } from "../../projects/proposal-membership.ts";
import { members, present } from "../../projects/proposal-registry.ts";
import { reservationTimeout } from "../../projects/reservation-timeout.ts";
import { withRoster, type RosterLock } from "../../store/proposal-roster.ts";
import { submitProposal } from "./submit.ts";

function contention(error: unknown) {
  const sqlite = error as { code?: unknown; errcode?: unknown } | null;
  return (
    sqlite?.code === "ERR_SQLITE_ERROR" &&
    typeof sqlite.errcode === "number" &&
    Number.isSafeInteger(sqlite.errcode) &&
    sqlite.errcode > 0 &&
    [5, 6].includes(sqlite.errcode & 255)
  );
}

// Only the authenticated native host supplies these coordinates. Hold no
// reservation over the lifetime of a client or while awaiting a protocol call.
function writerConnection(
  directory: string,
  checkout: string,
  agent: string,
  build: string,
) {
  const sender = proposalSender(directory, checkout, agent, build);
  function select(lock: RosterLock, deadline: number) {
    const live = sender(lock.body, deadline);
    lock.verify();
    return live;
  }
  const join = performance.now() + 2500;
  function bind() {
    return withRoster(directory, false, (lock) => select(lock, join), join);
  }
  // One retry while the initial connection is still being established. The
  // same monotonic budget covers both attempts. Never retry a proposal.
  let enrolled;
  try {
    enrolled = bind();
  } catch (error) {
    if (!contention(error)) throw error;
    reservationTimeout(join);
    enrolled = bind();
  }
  const { binding } = enrolled;
  function deliver(
    raw: unknown,
    current: () => boolean,
    reserve: () => boolean,
    until?: number,
    revision?: string,
  ): void {
    const deadline = Math.min(until ?? Infinity, performance.now() + 2500);
    let acquired = false;
    if (!current()) throw Error("Client changed");
    try {
      withRoster(
        directory,
        false,
        (lock) => {
          acquired = true;
          const live = select(lock, deadline);
          const { group, origin, scope, checkoutId } = live;
          if (binding !== live.binding) throw Error("Approval changed");
          if (revision !== undefined && revision !== origin.revision)
            throw Error("Revision changed");
          let initial = false;
          submitProposal(origin, raw, {
            checkoutId,
            deadline,
            relatedCurrent() {
              // Check siblings before attested() samples the submitting HEAD.
              return (
                !initial ||
                group.every(
                  (e) =>
                    e.root === checkout ||
                    !e.writers.length ||
                    present(e, deadline),
                )
              );
            },
            current() {
              reservationTimeout(deadline);
              lock.verify();
              live.target.verify();
              if (current()) return origin;
            },
            initial() {
              initial = true;
              return { ...scope, writers: members(group) };
            },
            reserve(s) {
              if (membership(s, origin.epoch, group).incomplete) return false;
              reservationTimeout(deadline);
              return reserve();
            },
          });
        },
        deadline,
      );
    } catch (error) {
      // No request replay. Only installation lock contention permits a later
      // distinct call to proceed on this same pinned connection.
      if (acquired || !contention(error)) throw error;
    }
  }
  return { sender, binding, deliver };
}

export function connectWriter(...args: Parameters<typeof writerConnection>) {
  return writerConnection(...args).deliver;
}

// A confirmation connection never exposes the direct writer. Each decision
// returns a single-use delivery for that exact draft, with a fresh budget.
export function connectConfirmedWriter(
  directory: string,
  checkout: string,
  agent: string,
  build: string,
) {
  const { sender, binding, deliver } = writerConnection(
    directory,
    checkout,
    agent,
    build,
  );
  return (raw: unknown, confirm: (preview: SubmissionPreview) => boolean) => {
    const accepted = confirmSubmission(
      directory,
      sender,
      binding,
      raw,
      confirm,
    );
    if (!accepted) return;
    let used = false;
    return (current: () => boolean, reserve: () => boolean, until: number) => {
      if (used) throw Error("Confirmation consumed");
      used = true;
      deliver(accepted.draft, current, reserve, until, accepted.revision);
    };
  };
}
