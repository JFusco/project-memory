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
  return { key: copies[0].key, tokens: copies.map(({ token }) => token) };
}
export type Membership = ReturnType<typeof membership>;

const matching =
  " WHERE duplicate_key=? AND created>? AND writer_stamp IN (SELECT stamp " +
  scopedWriters +
  ")";

// A read may still see rows awaiting ordinary expiry. Ignore those, but
// include future and invalid peers when comparing live group membership.
export function completeGroup(
  { db, now }: Store,
  { epoch, tree, root }: InboxScope,
  { key, tokens }: Membership,
) {
  const expected = new Set(tokens);
  if (!expected.size || expected.size !== tokens.length) return false;
  const rows = db
    .prepare("SELECT token FROM lesson_pending" + matching)
    .iterate(key, cutoff(now), epoch, tree, root);
  for (const { token } of rows)
    if (typeof token !== "string" || !expected.delete(token)) return false;
  return expected.size === 0;
}

export function consumeCopies(
  { db, now }: Store,
  { epoch, tree, root }: InboxScope,
  { key, tokens }: Membership,
) {
  // Never broaden the deletion to an unseen copy with the same key.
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
