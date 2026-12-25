import { dirname } from "node:path";
import { digest } from "../../projects/identity.ts";
import { learningEpoch } from "../../projects/learning.ts";
import type { Store } from "../../store/access.ts";
import { hasInbox } from "../../store/inbox.ts";
import { inboxFull } from "./capacity.ts";
import {
  completeGroup,
  membership,
  pendingGroups,
  scopedWriters,
} from "./pending.ts";
import { savedPage } from "./saved.ts";
import type { InboxScope } from "./scope.ts";

export type ReviewKind = "pending" | "saved";
export type ReviewItem = {
  ref: string;
  blocked: boolean;
  operation: string;
  symptom: string;
  problem: string;
  fix: string;
  check: string;
  agents: string[];
  sameRevision: boolean | null;
};
const size = 20;

function pendingPage(
  s: Store,
  scope: InboxScope,
  revision: string,
  offset: number,
) {
  const { groups, withheld } = pendingGroups(s, scope);
  const { epoch, tree, root } = scope;
  // A dismissal also affects silent approvals. A changed roster needs a fresh view.
  const roster = s.db
    .prepare(
      "SELECT CAST(serial AS TEXT),stamp,agent,provider " +
        scopedWriters +
        " ORDER BY serial",
    )
    .all(epoch, tree, root);
  const writers = digest(JSON.stringify(roster));
  const entries = [...groups.values()]
    .slice(offset, offset + size)
    .map((copies) => {
      const { key, token, card } = copies[0];
      const agents = [...new Set(copies.map((c) => c.agent))].sort();
      const matching = copies.filter((c) => c.revision === revision).length;
      const sameRevision =
        matching === copies.length ? true : matching === 0 ? false : null;
      const evidence = digest(
        JSON.stringify([writers, copies.map((c) => c.evidence)]),
      );
      return {
        key,
        token,
        card,
        agents,
        sameRevision,
        evidence,
        group: membership(copies),
      };
    });
  const total = groups.size;
  return { entries, withheld, total, more: total > offset + size };
}

// Keep database identifiers and decision tokens inside this transaction.
// The caller separately checks live checkout and file identity before and after.
export function reviewTargets(
  s: Store,
  scope: InboxScope,
  revision: string,
  kind: ReviewKind,
  page: number,
  includeTotals = false,
) {
  const { home, project, epoch, tree, root } = scope;
  const path = s.db.location();
  const offset = page * size;
  if (
    !path ||
    dirname(path) !== home ||
    !epoch ||
    learningEpoch(s, project) !== epoch ||
    !Number.isSafeInteger(s.now) ||
    s.now < 0 ||
    !Number.isSafeInteger(page) ||
    page < 0 ||
    !Number.isSafeInteger(offset + size) ||
    (kind !== "pending" && kind !== "saved") ||
    !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(revision)
  )
    return;
  if (!hasInbox(s.db))
    return {
      targets: [],
      withheld: 0,
      full: false,
      more: false,
      totals: undefined,
    };
  const { entries, withheld, more, total } =
    kind === "pending"
      ? pendingPage(s, scope, revision, offset)
      : savedPage(s, scope, revision, offset, size);
  const targets = entries.map((entry, index) => {
    const { key, token, card, agents, sameRevision, evidence } = entry;
    const group = "group" in entry ? entry.group : undefined;
    const { operation, symptom, problem, fix, check } = card;
    const ref = digest(
      JSON.stringify([
        "review",
        home,
        project,
        tree,
        root,
        epoch,
        revision,
        kind,
        page,
        index,
        key,
        token,
        card,
        evidence,
      ]),
    );
    // A withheld copy changes availability, not the identity of the visible group.
    const item: ReviewItem = {
      ref,
      blocked: group !== undefined && !completeGroup(s, scope, group),
      operation,
      symptom,
      problem,
      fix,
      check,
      agents,
      sameRevision,
    };
    const receipt = "receipt" in entry ? entry.receipt : undefined;
    return { item, key, token, group, receipt };
  });
  const result = { targets, withheld, full: inboxFull(s.db, s.now), more };
  if (!includeTotals) return { ...result, totals: undefined };
  // Only list requests need the other tab. Count it in the same snapshot,
  // without building another page or passing its text to the host.
  let other: number | null = null;
  try {
    other =
      kind === "pending"
        ? savedPage(s, scope, revision, 0, 0).total
        : pendingGroups(s, scope).groups.size;
  } catch {
    // An unreadable sibling list must not prevent review of this page.
  }
  const totals =
    kind === "pending"
      ? { pending: total, saved: other }
      : { pending: other, saved: total };
  return { ...result, totals };
}

export function reviewPage(
  s: Store,
  scope: InboxScope,
  revision: string,
  kind: ReviewKind,
  page: number,
) {
  const view = reviewTargets(s, scope, revision, kind, page);
  if (!view) throw Error("Review unavailable");
  const { targets, withheld, full, more } = view;
  return { items: targets.map(({ item }) => item), withheld, full, more };
}
