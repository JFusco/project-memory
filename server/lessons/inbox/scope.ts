import { storage } from "../../privacy/storage.ts";
import { checkoutIdentity } from "../../projects/checkout.ts";
import type {
  ProposalOrigin,
  ProposalRoster,
} from "../../projects/proposal-writers.ts";
import { expireInbox } from "../../retention/expire.ts";
import type { Store } from "../../store/access.ts";
import { hasInbox } from "../../store/inbox.ts";

// Captured by the local operator's saved-folder selection, never tool arguments.
export type InboxScope = Pick<
  ProposalOrigin,
  "home" | "project" | "tree" | "root" | "epoch"
>;
export type ProposalHost = {
  current: () => ProposalOrigin | undefined;
  relatedCurrent?: () => boolean;
  initial: () => ProposalRoster | undefined;
  checkoutId?: string;
  deadline?: number;
  reserve?: (s: Store) => boolean;
};
export function selected(scope: InboxScope) {
  if (!scope.epoch || !scope.home || storage(scope.home) !== scope.home)
    throw Error("Unavailable selection");
  return scope.home;
}
export function currentCheckout(
  scope: InboxScope,
  expected?: string,
  deadline?: number,
) {
  selected(scope);
  const { repo, checkoutId } = checkoutIdentity(scope.root, deadline);
  if (
    (expected !== undefined && expected !== checkoutId) ||
    repo.root !== scope.root ||
    repo.project !== scope.project ||
    repo.tree !== scope.tree
  )
    throw Error("Checkout changed");
  return repo.revision;
}
export function attested(
  expected: ProposalOrigin,
  current: () => ProposalOrigin | undefined,
  checkoutId?: string,
  deadline?: number,
) {
  if (currentCheckout(expected, checkoutId, deadline) !== expected.revision)
    return false;
  const live = current();
  return (
    !!live &&
    !!expected.stamp &&
    live.stamp === expected.stamp &&
    live.agent === expected.agent &&
    live.provider === expected.provider &&
    live.home === expected.home &&
    live.project === expected.project &&
    live.epoch === expected.epoch &&
    live.tree === expected.tree &&
    live.root === expected.root &&
    live.revision === expected.revision
  );
}
export function sample(clock: () => number) {
  const now = clock();
  if (!Number.isSafeInteger(now) || now < 0) throw Error("Invalid time");
  return now;
}
export function decisionTime(s: Store, clock: () => number) {
  const now = sample(clock);
  if (now < s.now) throw Error("Clock moved backward");
  if (now > s.now && hasInbox(s.db)) expireInbox(s.db, now);
  return now;
}
