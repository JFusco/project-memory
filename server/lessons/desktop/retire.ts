import type { Queue } from "../../store/desktop-queue.ts";
import { changed, maintain } from "../../retention/desktop.ts";
import { revalidate, type OfferedDraft } from "./preview.ts";

// Both decisions erase the wording. The suppression key lives only until
// the original deadline and is never re-keyed to an edited version.
export function retireDraft(
  q: Queue,
  offer: OfferedDraft,
  state: "dismissed" | "saved",
  clock: () => number,
) {
  revalidate(q, offer, clock());
  const table = q.schema + ".desktop_drafts";
  const write = q.db
    .prepare(
      `UPDATE ${table} SET state=?,revision=NULL, version=NULL, operation=NULL,
 symptom=NULL, problem=NULL, fix=NULL,"check"=NULL WHERE state='draft' AND ref=? AND stamp=? AND created=?`,
    )
    .run(state, offer.ref, offer.grant.stamp, offer.created);
  if (write.changes !== 1) throw Error("Stale");
  changed(q);
  maintain(q, clock());
  if (
    !q.db
      .prepare(`SELECT 1 FROM ${table} WHERE ref=? AND state=? AND created=?`)
      .get(offer.ref, state, offer.created)
  )
    throw Error("Stale");
}
