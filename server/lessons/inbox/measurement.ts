import { digest } from "../../projects/identity.ts";
import { membership } from "../../projects/proposal-membership.ts";
import {
  destination,
  registrations,
} from "../../projects/proposal-registry.ts";
import type { Store } from "../../store/access.ts";
import { measureInventory } from "../inventory/measure.ts";
import {
  currentContributors,
  inventoryHintClaim,
  savedProvenance,
} from "./provenance.ts";
import type { InboxScope } from "./scope.ts";

export type Measurement = "unassociated" | ReturnType<typeof measureInventory>;
export type Installation = { directory: string; body: string };

// No contributor data or token leaves this process. Installation denial can
// take effect before the corresponding database row has been removed.
export function measurementBinding(
  s: Store,
  scope: InboxScope,
  token: string,
  checkoutId: string,
  revision: string,
  installation?: Installation,
) {
  const unavailable = { binding: null, hintOptIn: false };
  try {
    const proof = savedProvenance(s, scope, token);
    if (proof === undefined) return;
    if (!proof || !installation || proof.checkoutId !== checkoutId)
      return unavailable;
    const { home, project, epoch, tree, root } = scope;
    const { directory, body } = installation;
    const target = destination(directory, home, project);
    const group = registrations(body).filter(
      (entry) => entry.home === home && entry.project === project,
    );
    const entry = group.find((entry) => entry.root === root);
    if (
      !entry ||
      entry.epoch !== epoch ||
      entry.tree !== tree ||
      entry.checkoutId !== checkoutId ||
      entry.physical !== target.physical ||
      membership(s, epoch, group).incomplete ||
      !currentContributors(entry, proof)
    )
      return unavailable;
    // A copied store can't speak for the approved one. On the original
    // save, permission and eligibility to measure this commit are distinct.
    const hintOptIn = proof.claim === inventoryHintClaim;
    const binding =
      proof.contributors[0]?.revision === revision
        ? digest(JSON.stringify([token, proof, entry, revision]))
        : null;
    target.verify();
    return { binding, hintOptIn };
  } catch {
    return unavailable;
  }
}

// Only the packaged verifier measures file selection. No writer may supply
// evidence. Release the read transactions before running the comparison.
export function measureSaved(
  root: string,
  revision: string,
  binding: string | null | undefined,
  active: () => boolean,
  recheck: () => string | null | undefined,
): Measurement {
  if (binding === undefined) return "unassociated";
  if (!binding || !active()) return "unavailable";
  const deadline = performance.now() + 2000;
  const live = () => active() && performance.now() < deadline;
  const result = measureInventory(root, revision, live);
  if (!live() || recheck() !== binding || !live()) return "unavailable";
  return result;
}
