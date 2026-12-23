import type { Store } from "../store/access.ts";
import { hasInbox } from "../store/inbox.ts";
import { read } from "../store/read.ts";
import { learningEpoch } from "./learning.ts";
import {
  destination,
  liveCheckout,
  members,
  present,
  type Registration,
} from "./proposal-registry.ts";
import { recipientKey, validRecipient } from "./proposal-recipient.ts";
import { selectedAgents } from "./proposal-routes.ts";
import type { ProposalWriter } from "./proposal-writers.ts";

// Do not import authority from these rows. A database row without its exact
// installation approval is an incomplete change and can only be removed.
export function membership(s: Store, epoch: string, group: Registration[]) {
  const installed = hasInbox(s.db);
  const rows = installed
    ? (s.db
        .prepare(
          `SELECT epoch,tree,root,agent,provider,stamp FROM proposal_writers
             WHERE provider LIKE 'pm.%'
             ORDER BY serial`,
        )
        .all() as (ProposalWriter & { epoch: string })[])
    : [];
  if (rows.some((row) => row.epoch !== epoch || !validRecipient(row)))
    throw Error("Invalid writer");
  const expected = members(group);
  const fingerprint = (w: ProposalWriter) =>
    JSON.stringify([...recipientKey(w), w.stamp]);
  const stored = new Set(rows.map(fingerprint)),
    approved = new Set(expected.map(fingerprint));
  const extra = rows.filter((row) => !approved.has(fingerprint(row)));
  const absent = installed
    ? expected.filter((w) => !stored.has(fingerprint(w)))
    : [];
  return {
    installed,
    rows,
    extra,
    absent,
    incomplete: !!(extra.length || absent.length),
  };
}

// A denied address remains recoverable while its original store and learning
// period retain a writer whose removal was interrupted after publication.
export function interruptedRemoval(
  directory: string,
  anchor: Registration,
  list: Registration[],
) {
  let target;
  try {
    target = destination(directory, anchor.home, anchor.project);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
  if (target.physical !== anchor.physical) return false;
  let recoverable = false;
  try {
    recoverable = read(anchor.home, anchor.project, (s) => {
      if (learningEpoch(s, anchor.project) !== anchor.epoch) return false;
      const group = list.filter(
        (e) => e.home === anchor.home && e.project === anchor.project,
      );
      return membership(s, anchor.epoch, group).extra.some(
        (row) => row.root === anchor.root && row.tree === anchor.tree,
      );
    });
  } catch (error) {
    // Disabling a project ends learning and purges its inbox.
    if (!(error instanceof Error && error.message === "Disabled project"))
      throw error;
  }
  target.verify();
  return recoverable;
}

export function membershipView(
  project: string,
  checkout: string,
  approvals: Registration[],
  prior: Registration[],
  db: ReturnType<typeof membership>,
) {
  const paths = new Set([
    ...approvals.filter((e) => e.active.length).map((e) => e.root),
    ...db.rows.map((r) => r.root),
  ]);
  const related = [...paths].filter((p) => p !== checkout).sort();
  const missing = [...paths]
    .filter((path) => {
      const entry = prior.find((e) => e.root === path);
      if (entry?.active.length) return !present(entry);
      const here = liveCheckout(path);
      return (
        !here ||
        here.repo.project !== project ||
        db.rows.some((r) => r.root === path && r.tree !== here.repo.tree)
      );
    })
    .sort();
  const affected = selectedAgents([
    ...new Set(
      [...db.extra, ...db.absent]
        .filter((w) => w.root === checkout)
        .map((w) => w.agent),
    ),
  ]);
  return { related, missing, affected };
}
