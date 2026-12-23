import { policy, type Store } from "../store/access.ts";
import { digest } from "./identity.ts";
import { learningEpoch } from "./learning.ts";
import {
  interruptedRemoval,
  membership,
  membershipView,
} from "./proposal-membership.ts";
import { liveCheckout, type Registration } from "./proposal-registry.ts";
import { missingDestination } from "./proposal-missing.ts";
import type { EnrollmentRequest } from "./proposal-routes.ts";
export type EnrollmentView = {
  token: string;
  checkout: string;
  setupId: string;
  denialOnly: boolean;
  learning: boolean;
  active: string[];
  paused: string[];
  affected: string[];
  missing: string[];
  related: string[];
  state: string;
};

export function selection(
  directory: string,
  list: Registration[],
  input: EnrollmentRequest,
  projectPin?: string,
) {
  const { home, checkout, setup = checkout } = input;
  const at = (path: string) => list.find((e) => e.root === path);
  const registered = at(setup);
  if (registered?.active.length && registered.home !== home)
    return missingDestination(registered, input, projectPin);
  const anchor = registered?.home === home ? registered : undefined;
  // Pin the selected directory separately from the previous installation.
  // A new checkout can revoke the old permission, never inherit it.
  const anchorLive = () => liveCheckout(setup, undefined, input.setupId);
  const observed = anchorLive();
  const replaced =
    anchor &&
    anchor.checkoutId !== observed?.checkoutId &&
    (anchor.active.length ||
      projectPin === anchor.project ||
      (observed && interruptedRemoval(directory, anchor, list)));
  const initial = replaced ? undefined : observed;
  const setupId = observed?.checkoutId ?? anchor?.checkoutId;
  const project = initial?.repo.project ?? anchor?.project;
  if (
    !setupId ||
    !project ||
    (projectPin !== undefined && project !== projectPin) ||
    (input.setupId && input.setupId !== setupId) ||
    (!initial && checkout !== setup)
  )
    throw Error("Unknown checkout");
  const group = list.filter((e) => e.home === home && e.project === project);
  const known = group.find((e) => e.root === checkout);
  const targetLive = () => {
    const entry = at(checkout);
    if (entry?.active.length && !known) return;
    const live = liveCheckout(checkout, known);
    if (live?.repo.project === project) return live;
  };
  const live = checkout === setup ? initial : targetLive();
  const verify = () => {
    if (
      anchorLive()?.revisionId !== observed?.revisionId ||
      (checkout !== setup && targetLive()?.revisionId !== live?.revisionId)
    )
      throw Error("Checkout changed");
  };
  return { live, project, group, known, setup, setupId, verify };
}

export function inspect(
  s: Store,
  input: EnrollmentRequest,
  selected: ReturnType<typeof selection>,
  physical: string,
) {
  const { project, group: prior, live } = selected;
  const { home, checkout, builds } = input;
  if (policy(s).enabled !== 1) throw Error("Selection changed");
  const epoch = learningEpoch(s, project) ?? "";
  const staleStore = prior.some(
    (e) => (e.home !== home || e.physical !== physical) && e.active.length,
  );
  // Empty entries retain the exact denied address if a deletion was
  // interrupted, even when the operator restored the project store.
  const group = prior.filter(
    (e) => !e.active.length || (e.physical === physical && e.epoch === epoch),
  );
  const staleEpoch =
    !!selected.known?.active.length && selected.known.epoch !== epoch;
  const installationOnly = staleStore || staleEpoch;
  const approvals = installationOnly ? prior : group;
  const known = approvals.find((e) => e.root === checkout);
  const db = membership(s, epoch, group);
  if (!live && !selected.known && !db.extra.some((r) => r.root === checkout))
    throw Error("Unknown checkout");
  const { related, missing, affected } = membershipView(
    project,
    checkout,
    approvals,
    prior,
    db,
  );
  const active = known?.active ?? [];
  const paused = active.filter(
    (agent) =>
      installationOnly ||
      known?.writers.some(
        (w) => w.route === agent && builds[agent] !== w.build,
      ),
  );
  const state = staleStore
    ? "store-changed"
    : staleEpoch
      ? "learning-changed"
      : !epoch
        ? "learning-off"
        : db.incomplete
          ? "enrollment-incomplete"
          : !live || missing.length
            ? "checkout-missing"
            : paused.length
              ? "client-changed"
              : !Object.keys(builds).length
                ? "route-unsupported"
                : "ready";
  const token = digest(
    JSON.stringify([
      home,
      project,
      physical,
      checkout,
      selected.setup,
      selected.setupId,
      live?.revisionId,
      epoch,
      prior,
      db.installed,
      db.rows,
      builds,
      missing,
    ]),
  );
  const view: EnrollmentView = {
    token,
    checkout,
    setupId: selected.setupId,
    denialOnly: installationOnly || !live,
    learning: !!epoch,
    active,
    paused,
    affected,
    related,
    missing,
    state,
  };
  return {
    project,
    physical,
    live,
    epoch,
    group,
    known,
    db,
    view,
    installationOnly,
  };
}

export type EnrollmentSnapshot = ReturnType<typeof inspect>;
