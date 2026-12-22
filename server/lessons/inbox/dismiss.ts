import { learningEpoch } from "../../projects/learning.ts";
import { cutoff } from "../../retention/expire.ts";
import { access } from "../../store/access.ts";
import { hasInbox } from "../../store/inbox.ts";
import { pendingRows, storedCard } from "./card.ts";
import {
  currentCheckout,
  decisionTime,
  sample,
  selected,
  type InboxScope,
} from "./scope.ts";

export function dismissProposal(
  scope: InboxScope,
  token: string,
  clock: () => number = Date.now,
) {
  try {
    if (!token || typeof token !== "string") return false;
    const { project, epoch, tree, root } = scope;
    return access(
      selected(scope),
      project,
      (s) => {
        const { db } = s;
        if (!hasInbox(db) || learningEpoch(s, project) !== epoch) return false;
        currentCheckout(scope);
        const now = decisionTime(s, clock);
        const row = db
          .prepare(pendingRows + " AND p.token=?")
          .get(epoch, tree, root, cutoff(now), now, token);
        const item = row && storedCard(scope, row);
        if (!item || item.token !== token) return false;
        const writers =
          "FROM proposal_writers WHERE epoch=? AND tree=? AND root=?";
        // Include approved sources that have yet to submit. Later approvals have
        // a higher serial, even at the same wall-clock time.
        const deleted = db
          .prepare(
            "DELETE FROM lesson_pending WHERE duplicate_key=? AND writer_stamp IN (SELECT stamp " +
              writers +
              ")",
          )
          .run(item.key, epoch, tree, root);
        if (!deleted.changes) throw Error("Stale proposal");
        const marker = db
          .prepare(
            `INSERT INTO lesson_dismissals
      (epoch,tree,root,duplicate_key,dismissed,through_serial)
      VALUES(?,?,?,?,?,(SELECT MAX(serial) ${writers}))
      ON CONFLICT(epoch,tree,root,duplicate_key) DO UPDATE SET
      dismissed=excluded.dismissed,through_serial=excluded.through_serial`,
          )
          .run(epoch, tree, root, item.key, now, epoch, tree, root);
        if (marker.changes !== 1) throw Error("Dismissal unavailable");
        return true;
      },
      false,
      sample(clock),
    );
  } catch {
    return false;
  }
}
