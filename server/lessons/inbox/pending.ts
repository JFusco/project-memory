import { cutoff } from "../../retention/expire.ts";
import type { Store } from "../../store/access.ts";
import { pendingRows, storedCard } from "./card.ts";
import type { InboxScope } from "./scope.ts";

type Copy = NonNullable<ReturnType<typeof storedCard>> & { evidence: string };

// One deterministic representative per key. Retain the exact group privately
// so a decision made before any member changes cannot consume its replacement.
export function pendingGroups({ db, now }: Store, scope: InboxScope) {
  const { epoch, tree, root } = scope;
  const groups = new Map<string, Copy[]>();
  let withheld = 0;
  const rows = db
    .prepare(pendingRows + " ORDER BY p.created,p.token LIMIT 201")
    .all(epoch, tree, root, cutoff(now), now);
  if (rows.length > 200) throw Error("Invalid inbox");
  for (const row of rows) {
    const item = storedCard(scope, row);
    if (!item) {
      withheld++;
      continue;
    }
    const copies = groups.get(item.key) ?? [];
    copies.push({ ...item, evidence: JSON.stringify(row) });
    groups.set(item.key, copies);
  }
  return { groups, withheld };
}

export const scopedWriters =
  "FROM proposal_writers WHERE epoch=? AND tree=? AND root=?";

export function membership(copies: readonly Copy[]) {
  const members = copies.map(({ token, agent, provider, stamp, revision }) => ({
    token,
    agent,
    provider,
    stamp,
    revision,
  }));
  return { key: copies[0].key, members };
}
export type Membership = ReturnType<typeof membership>;

const matching =
  " WHERE duplicate_key=? AND created>? AND writer_stamp IN (SELECT stamp " +
  scopedWriters +
  ")";

// Include hidden and future copies even when no card can be displayed.
export function awaitingReview(
  { db, now }: Store,
  { epoch, tree, root }: InboxScope,
  key: string,
) {
  return !!db
    .prepare("SELECT 1 FROM lesson_pending" + matching + " LIMIT 1")
    .get(key, cutoff(now), epoch, tree, root);
}

// A read may still see rows awaiting ordinary expiry. Ignore those, but
// include future and invalid peers when comparing live group membership.
export function completeGroup(
  { db, now }: Store,
  { epoch, tree, root }: InboxScope,
  { key, members }: Membership,
) {
  const expected = new Map(members.map((m) => [m.token, m]));
  if (!expected.size || expected.size !== members.length) return false;
  const rows = db
    .prepare(
      "SELECT token,writer_stamp,revision FROM lesson_pending" + matching,
    )
    .iterate(key, cutoff(now), epoch, tree, root);
  for (const { token, writer_stamp, revision } of rows) {
    if (typeof token !== "string") return false;
    const expectedCopy = expected.get(token);
    if (
      !expectedCopy ||
      expectedCopy.stamp !== writer_stamp ||
      expectedCopy.revision !== revision
    )
      return false;
    expected.delete(token);
  }
  return expected.size === 0;
}

export function consumeCopies(
  { db, now }: Store,
  { epoch, tree, root }: InboxScope,
  { key, members }: Membership,
) {
  // Never broaden the deletion to an unseen copy with the same key.
  const tokens = members.map(({ token }) => token);
  if (!tokens.length || tokens.length > 200) throw Error("Stale proposal");
  const placeholders = tokens.map(() => "?").join(",");
  const deleted = db
    .prepare(
      "DELETE FROM lesson_pending" +
        matching +
        " AND created<=? AND token IN (" +
        placeholders +
        ")",
    )
    .run(key, cutoff(now), epoch, tree, root, now, ...tokens);
  if (deleted.changes !== tokens.length) throw Error("Stale proposal");
}
