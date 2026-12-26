import { learningEpoch } from "../../projects/learning.ts";
import { access, type Store } from "../../store/access.ts";
import { hasInbox } from "../../store/inbox.ts";
import {
  completeGroup,
  consumeCopies,
  membership,
  type Membership,
  pendingGroups,
  scopedWriters,
} from "./pending.ts";
import {
  currentCheckout,
  decisionTime,
  sample,
  selected,
  type InboxScope,
} from "./scope.ts";

export function dismissed(
  { db }: Store,
  { epoch, tree, root }: InboxScope,
  key: string,
  serial: number,
) {
  return !!db
    .prepare(
      `SELECT 1 FROM lesson_dismissals WHERE epoch=? AND tree=? AND root=?
     AND duplicate_key=? AND through_serial>=?`,
    )
    .get(epoch, tree, root, key, serial);
}

// Both the existing token decision and the native review path must first
// revalidate the offered item under the same reservation.
export function dismissGroup(s: Store, scope: InboxScope, group: Membership) {
  if (!completeGroup(s, scope, group)) return false;
  const { key } = group;
  const { epoch, tree, root } = scope;
  consumeCopies(s, scope, group);
  // Cover silent sources too, but never a later approval at the same time.
  const marker = s.db
    .prepare(
      `INSERT INTO lesson_dismissals
      (epoch,tree,root,duplicate_key,dismissed,through_serial)
      VALUES(?,?,?,?,?,(SELECT MAX(serial) ${scopedWriters}))
      ON CONFLICT(epoch,tree,root,duplicate_key) DO UPDATE SET
      dismissed=excluded.dismissed,through_serial=excluded.through_serial`,
    )
    .run(epoch, tree, root, key, s.now, epoch, tree, root);
  if (marker.changes !== 1) throw Error("Dismissal unavailable");
  return true;
}

export function dismissProposal(
  scope: InboxScope,
  token: string,
  clock: () => number = Date.now,
) {
  try {
    if (!token || typeof token !== "string") return false;
    const { project, epoch } = scope;
    return access(
      selected(scope),
      project,
      (s) => {
        const { db } = s;
        if (!hasInbox(db) || learningEpoch(s, project) !== epoch) return false;
        currentCheckout(scope);
        const now = decisionTime(s, clock);
        const locked = { db, now };
        const { groups } = pendingGroups(locked, scope);
        for (const copies of groups.values())
          if (copies.some((copy) => copy.token === token))
            return dismissGroup(locked, scope, membership(copies));
        return false;
      },
      false,
      sample(clock),
    );
  } catch {
    return false;
  }
}
