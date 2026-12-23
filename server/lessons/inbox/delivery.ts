import { checkoutIdentity } from "../../projects/checkout.ts";
import { supportedSender } from "../../projects/proposal-routes.ts";
import { membership } from "../../projects/proposal-membership.ts";
import {
  destination,
  member,
  members,
  present,
  registrations,
} from "../../projects/proposal-registry.ts";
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
export function connectWriter(
  directory: string,
  checkout: string,
  agent: string,
  build: string,
) {
  if (!supportedSender(agent)) throw Error("Writer unavailable");
  function select(lock: RosterLock, deadline: number) {
    const entries = registrations(lock.body);
    const entry = entries.find((e) => e.root === checkout);
    const writer = entry?.writers.find(
      (w) => w.route === agent && w.build === build,
    );
    if (!entry || !writer) throw Error("Writer unavailable");
    const { home, project, epoch, physical, checkoutId } = entry;
    const target = destination(directory, home, project);
    const live = checkoutIdentity(checkout, deadline);
    if (
      target.physical !== physical ||
      live.checkoutId !== checkoutId ||
      live.repo.root !== checkout ||
      live.repo.project !== project ||
      live.repo.tree !== entry.tree
    )
      throw Error("Selection changed");
    const scope = { home, project, epoch };
    const origin = {
      ...scope,
      ...member(entry, writer),
      revision: live.repo.revision,
    };
    const group = entries.filter(
      (e) => e.home === home && e.project === project,
    );
    const binding = JSON.stringify([
      home,
      physical,
      project,
      epoch,
      checkoutId,
      writer.stamp,
    ]);
    lock.verify();
    return { binding, scope, group, origin, target, checkoutId };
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
  return (
    raw: unknown,
    current: () => boolean,
    reserve: () => boolean,
    until?: number,
  ): void => {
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
  };
}
