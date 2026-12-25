import { join } from "node:path";
import { storage } from "../privacy/storage.ts";
import type { Store } from "../store/access.ts";
import { hasInbox, initializeInbox } from "../store/inbox.ts";
import { physicalFiles } from "../store/file.ts";
import { type RosterLock } from "../store/proposal-roster.ts";
import { checkoutIdentity } from "./checkout.ts";
import { learningEpoch } from "./learning.ts";
import { membership } from "./proposal-membership.ts";
import {
  destination,
  members,
  present,
  registrations,
} from "./proposal-registry.ts";
import { supportedSender } from "./proposal-routes.ts";
import { prepareWriters, type ProposalOrigin } from "./proposal-writers.ts";

type Scope = Pick<
  ProposalOrigin,
  "home" | "project" | "tree" | "root" | "epoch"
>;

// The human has accepted. Keep the installation reservation through the
// project commit, including when the installation had no roster file.
export function confirmedWriters(
  directory: string,
  lock: RosterLock,
  { home, project, tree, root, epoch }: Scope,
  s: Store,
): () => void {
  if (
    !s.db.isTransaction ||
    !epoch ||
    s.db.location() !== join(home, project + ".sqlite")
  )
    throw Error("Approval unavailable");
  const location = physicalFiles(directory);
  const target = destination(directory, home, project);
  const entries = registrations(lock.body).filter((e) => e.writers.length);
  const group = entries.filter((e) => e.home === home && e.project === project);
  const known = entries.find((e) => e.root === root);
  const { repo, revisionId, checkoutId } = checkoutIdentity(root);
  if (
    repo.root !== root ||
    repo.project !== project ||
    repo.tree !== tree ||
    (known &&
      (!group.includes(known) ||
        known.tree !== tree ||
        known.checkoutId !== checkoutId)) ||
    group.some(
      (e) =>
        e.physical !== target.physical ||
        e.epoch !== epoch ||
        !e.active.every(supportedSender),
    )
  )
    throw Error("Approval unavailable");

  function current() {
    if (
      learningEpoch(s, project) !== epoch ||
      !group.every((e) => e === known || present(e)) ||
      checkoutIdentity(root).revisionId !== revisionId ||
      storage(directory) !== directory ||
      physicalFiles(directory) !== location
    )
      throw Error("Approval unavailable");
    target.verify();
    lock.verify();
  }
  if (!hasInbox(s.db)) {
    current();
    const install = prepareWriters(s, {
      home,
      project,
      epoch,
      writers: members(group),
    });
    initializeInbox(s.db);
    install();
  }
  function verify() {
    const writers = membership(s, epoch, group);
    if (!writers.installed || writers.incomplete)
      throw Error("Approval unavailable");
    current();
  }
  verify();
  return verify;
}
