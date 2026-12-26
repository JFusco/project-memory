import { read } from "../store/read.ts";
import { checkoutIdentity } from "./checkout.ts";
import { learningEpoch } from "./learning.ts";
import { membership } from "./proposal-membership.ts";
import { destination, type Registration } from "./proposal-registry.ts";
import { supportedSender } from "./proposal-routes.ts";
import type { Choice } from "./retention-group.ts";

export type Target = Omit<Choice, "stamp"> & {
  checkout: string;
  agent: string;
};
export type ApprovalCheck = (target: Readonly<Target>) => boolean;

export function candidates(
  entries: Registration[],
  targets: readonly Target[],
) {
  const stamps = new Set<string>();
  return targets.map(({ agent, checkout, build, audience }) => {
    const entry = entries.find((e) => e.root === checkout);
    const writer = entry?.writers.find(
      (w) => w.route === agent && w.build === build,
    );
    if (
      !writer ||
      !entry ||
      !supportedSender(agent) ||
      stamps.has(writer.stamp) ||
      (audience !== "terminal" && audience !== "primary")
    )
      throw Error("Invalid target");
    stamps.add(writer.stamp);
    const target = Object.freeze({ agent, checkout, build, audience });
    return {
      entry,
      writer,
      target,
      choice: { stamp: writer.stamp, build, audience },
    };
  });
}

export function fromStamps(
  entries: Registration[],
  selected: Choice[],
  stamps: string[],
) {
  const targets = stamps.map((stamp) => {
    const choice = selected.find((c) => c.stamp === stamp);
    const entry = entries.find((e) => e.writers.some((w) => w.stamp === stamp));
    const writer = entry?.writers.find((w) => w.stamp === stamp);
    if (!choice || !entry || !writer) throw Error("Missing target");
    return {
      agent: writer.route,
      checkout: entry.root,
      build: choice.build,
      audience: choice.audience,
    };
  });
  return candidates(entries, targets);
}

// Keep every project's read reservation until the one roster publication.
// No project file is changed by selection or release.
export function checkTargets<T>(
  directory: string,
  entries: Registration[],
  batch: ReturnType<typeof candidates>,
  current: ApprovalCheck,
  run: (versions: string[], verify: () => void) => T,
) {
  const checks: (() => void)[] = [];
  const versions: string[] = [];
  function verify() {
    for (const check of checks) check();
  }
  function next(i: number): T {
    if (i === batch.length) {
      for (const { target } of batch)
        if (current(target) !== true) throw Error("Selection declined");
      verify();
      return run(versions, verify);
    }
    const { entry, target } = batch[i];
    const { home, project, epoch, root } = entry;
    const place = destination(directory, home, project);
    const live = checkoutIdentity(root);
    if (
      live.repo.root !== root ||
      live.checkoutId !== entry.checkoutId ||
      live.repo.project !== project ||
      live.repo.tree !== entry.tree ||
      entry.physical !== place.physical
    )
      throw Error("Changed destination");
    versions.push(live.revisionId);
    const group = entries.filter(
      (e) => e.project === project && e.home === home,
    );
    return read(home, project, (s) => {
      if (
        learningEpoch(s, project) !== epoch ||
        membership(s, epoch, group).incomplete
      )
        throw Error("Intake unavailable");
      checks.push(() => {
        if (checkoutIdentity(target.checkout).revisionId !== live.revisionId)
          throw Error("Changed checkout");
        place.verify();
      });
      return next(i + 1);
    });
  }
  return next(0);
}
