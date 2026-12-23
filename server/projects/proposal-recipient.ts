import { isAbsolute } from "node:path";
import { identity, type Identity } from "./identity.ts";
import { localProvider } from "./proposal-routes.ts";
import { automaticRecipient, unresolvedDesktopSelection } from "./recipient.ts";

export type ProposalRecipient = Pick<Identity, "tree" | "root"> & {
  agent: string;
  provider: string;
};

export function recipientKey(r: ProposalRecipient) {
  return [r.tree, r.root, r.agent, r.provider];
}

export function validRecipient({
  tree,
  root,
  agent,
  provider,
}: ProposalRecipient) {
  return (
    typeof tree === "string" &&
    /^[a-f0-9]{64}$/.test(tree) &&
    typeof root === "string" &&
    isAbsolute(root) &&
    automaticRecipient(agent) &&
    typeof provider === "string" &&
    /^[a-z0-9._-]{1,128}$/i.test(provider) &&
    (!/^pm\./i.test(provider) || provider === localProvider(agent)) &&
    !unresolvedDesktopSelection(agent, provider)
  );
}

// A host may need to revoke a valid approval after the checkout has
// disappeared. Check the live directory only when admitting a writer.
export function checkoutRevision(
  project: string,
  w: ProposalRecipient,
  deadline?: number,
) {
  const here = identity(w.root, deadline);
  if (here.project !== project || here.tree !== w.tree || here.root !== w.root)
    throw Error("Checkout changed");
  return here.revision;
}
