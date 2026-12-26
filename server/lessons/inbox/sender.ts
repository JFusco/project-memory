import { checkoutIdentity } from "../../projects/checkout.ts";
import { supportedSender } from "../../projects/proposal-routes.ts";
import {
  destination,
  member,
  registrations,
} from "../../projects/proposal-registry.ts";

// Both readers and writers must match the native launch and the same
// physical checkout, installation approval and destination on each use.
export function proposalSender(
  directory: string,
  checkout: string,
  agent: string,
  build: string,
  purpose: "intake" | "inventory" = "intake",
) {
  if (!supportedSender(agent)) throw Error("Writer unavailable");
  return (body: string, deadline: number) => {
    const entries = registrations(body);
    const entry = entries.find((e) => e.root === checkout);
    const writer = entry?.writers.find(
      (w) => w.route === agent && w.build === build,
    );
    if (!entry || !writer || (purpose !== "inventory" && writer.intake?.paused))
      throw Error("Writer unavailable");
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
      purpose === "inventory" ? null : writer.intake?.generation,
    ]);
    return { entry, writer, binding, scope, group, origin, target, checkoutId };
  };
}
