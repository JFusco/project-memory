import { digest } from "../../projects/identity.ts";
import { learningEpoch } from "../../projects/learning.ts";
import { membership } from "../../projects/proposal-membership.ts";
import { reservationTimeout } from "../../projects/reservation-timeout.ts";
import type { Store } from "../../store/access.ts";
import { readRoster } from "../../store/proposal-roster.ts";
import { hasProvenance } from "../../store/provenance.ts";
import { read } from "../../store/read.ts";
import { inventoryRecurrence } from "../inventory/recurrence.ts";
import {
  currentContributors,
  inventoryHintClaim,
  savedProvenance,
} from "./provenance.ts";
import { savedHintTokens } from "./saved.ts";
import { currentCheckout } from "./scope.ts";
import { proposalSender } from "./sender.ts";

type Selection = ReturnType<ReturnType<typeof proposalSender>>;
type Candidate = { fixed: string; binding: string };

// Validate only local approvals. The sender must have contributed under
// this exact grant. A renewal or a second writer's approval cannot replace it.
function candidates(s: Store, live: Selection, deadline: number) {
  const { origin, group, entry } = live;
  const { project, epoch, revision, stamp, agent, provider } = origin;
  const selected: Candidate[] = [];
  if (
    !hasProvenance(s.db) ||
    learningEpoch(s, project) !== epoch ||
    membership(s, epoch, group).incomplete
  )
    return selected;
  const revisions = new Set<string>();
  const approvals = digest(JSON.stringify([origin, group]));
  for (const token of savedHintTokens(s, origin, revision)) {
    reservationTimeout(deadline);
    const proof = savedProvenance(s, origin, token);
    if (
      proof?.claim !== inventoryHintClaim ||
      !currentContributors(entry, proof) ||
      !proof.contributors.some(
        (c) =>
          c.stamp === stamp && c.agent === agent && c.provider === provider,
      )
    )
      continue;
    const fixed = proof.contributors[0].revision;
    if (revisions.has(fixed) || fixed === revision) continue;
    revisions.add(fixed);
    const binding = digest(JSON.stringify([approvals, token, proof]));
    selected.push({ fixed, binding });
    if (selected.length === 3) break;
  }
  return selected;
}

// Bind once at the native join. A connection that could not establish
// enrollment cannot acquire one later, even if the same route is enabled.
export function connectInventoryRecall(
  directory: string,
  checkout: string,
  agent: string,
  build: string,
): (current: () => boolean, reserve: () => boolean, until: number) => boolean {
  let sender: ReturnType<typeof proposalSender>, pinned: string;
  try {
    const join = performance.now() + 2500;
    sender = proposalSender(directory, checkout, agent, build, "inventory");
    pinned = readRoster(directory, (body) => sender(body, join).binding);
  } catch {
    return () => false;
  }
  return (current, reserve, until) => {
    try {
      if (!Number.isFinite(until)) return false;
      const deadline = Math.min(until, performance.now() + 2500);
      let running = true;
      const active = () => {
        if (!running || performance.now() >= deadline) return false;
        // A failed or interrupted challenge ends this whole request, even
        // when an individual Git comparison converts its exception to false.
        running = false;
        running = current() === true && performance.now() < deadline;
        return running;
      };

      function inspect<T>(
        project: (live: Selection, proofs: Candidate[]) => T,
      ) {
        return readRoster(directory, (body) => {
          const live = sender(body, deadline);
          if (live.binding !== pinned) throw Error("Changed enrollment");
          const { home, project: id } = live.scope;
          return read(
            home,
            id,
            (s) => {
              const proofs = candidates(s, live, deadline);
              reservationTimeout(deadline);
              live.target.verify();
              const result = project(live, proofs);
              live.target.verify();
              return result;
            },
            Date.now(),
            deadline,
          );
        });
      }

      if (!active()) return false;
      const { revision, proofs } = inspect(({ origin }, proofs) => ({
        revision: origin.revision,
        proofs,
      }));
      // Only detached revision IDs and consistency digests cross this gap.
      // No read lock survives into the historical and current comparisons.
      for (const { fixed, binding } of proofs) {
        if (!active()) return false;
        if (!inventoryRecurrence(checkout, revision, fixed, active, deadline))
          continue;
        if (!active()) return false;
        const allowed = inspect(
          (live, fresh) =>
            fresh.some((candidate) => candidate.binding === binding) &&
            active() &&
            reserve() === true &&
            active() &&
            currentCheckout(live.origin, live.checkoutId, deadline) ===
              revision &&
            active(),
        );
        return allowed && performance.now() < deadline;
      }
    } catch {
      // Denial, contention and invalid records all produce the same answer.
    }
    return false;
  };
}
