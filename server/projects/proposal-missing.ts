import { lstatSync } from "node:fs";
import { join } from "node:path";
import { liveCheckout, type Registration } from "./proposal-registry.ts";
import type { EnrollmentRequest } from "./proposal-routes.ts";

// A new saved folder must never inherit the old folder's approval. Expose
// only this same checkout's obsolete entry for installation-only revocation.
export function missingDestination(
  known: Registration,
  input: EnrollmentRequest,
  projectPin?: string,
) {
  const { root: setup, project, checkoutId: setupId } = known;
  function requireAbsent() {
    try {
      lstatSync(join(known.home, project + ".sqlite"));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    }
    throw Error("Ambiguous destination");
  }
  const current = () => liveCheckout(setup, known, input.setupId);
  const live = current();
  if (
    input.checkout !== setup ||
    live?.repo.project !== project ||
    (projectPin !== undefined && projectPin !== project) ||
    !["status", "revoke"].includes(input.action)
  )
    throw Error("Ambiguous destination");
  requireAbsent();
  const verify = () => {
    if (current()?.revisionId !== live.revisionId)
      throw Error("Checkout changed");
    requireAbsent();
  };
  return { live, project, group: [known], known, setup, setupId, verify };
}
