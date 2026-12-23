import { digest } from "../../projects/identity.ts";
import { membership } from "../../projects/proposal-membership.ts";
import {
  destination,
  registrations,
} from "../../projects/proposal-registry.ts";
import {
  localProvider,
  supportedSender,
} from "../../projects/proposal-routes.ts";
import type { Store } from "../../store/access.ts";
import { measureInventory } from "../inventory/measure.ts";
import { inventoryClaim, savedProvenance } from "./provenance.ts";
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
  try {
    const proof = savedProvenance(s, scope, token);
    if (proof === undefined) return;
    if (
      !proof ||
      !installation ||
      proof.claim !== inventoryClaim ||
      proof.checkoutId !== checkoutId ||
      !proof.contributors.length
    )
      return null;
    const { home, project, epoch, tree, root } = scope;
    const { directory, body } = installation;
    const target = destination(directory, home, project);
    const group = registrations(body).filter(
      (e) => e.home === home && e.project === project,
    );
    const entry = group.find((e) => e.root === root);
    if (
      !entry ||
      entry.epoch !== epoch ||
      entry.tree !== tree ||
      entry.checkoutId !== checkoutId ||
      entry.physical !== target.physical ||
      membership(s, epoch, group).incomplete
    )
      return null;
    for (const source of proof.contributors) {
      if (
        source.revision !== revision ||
        !supportedSender(source.agent) ||
        source.provider !== localProvider(source.agent) ||
        !entry.writers.some(
          (w) => w.route === source.agent && w.stamp === source.stamp,
        )
      )
        return null;
    }
    target.verify();
    return digest(JSON.stringify([token, proof, entry, revision]));
  } catch {
    return null;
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
