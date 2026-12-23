import type { Store } from "../../store/access.ts";
import { canonicalCard, uuid } from "./card.ts";
import { savedToken } from "./save.ts";
import type { InboxScope } from "./scope.ts";

// Stream the selected checkout in stable order. Only validated saves occupy
// page positions. Count withheld rows across the checkout without retaining them.
export function savedPage(
  { db, now }: Store,
  scope: InboxScope,
  revision: string,
  offset: number,
  size: number,
) {
  const { epoch, tree, root } = scope;
  const rows = db
    .prepare(
      `SELECT id,token,
   CASE WHEN saved BETWEEN 0 AND 9007199254740991 THEN saved END AS saved,
   CASE WHEN version=1 THEN 1 END AS version,operation,symptom,problem,fix,"check"
   FROM lesson_saved WHERE epoch=? AND tree=? AND root=?
   ORDER BY lesson_saved.saved DESC,id`,
    )
    .iterate(epoch, tree, root);
  const entries = [];
  let withheld = 0;
  let visible = 0;
  for (const row of rows) {
    const { id, token, saved } = row;
    const result = canonicalCard({ ...scope, revision }, row);
    if (
      !result ||
      typeof id !== "string" ||
      !/^[a-f0-9]{64}$/.test(id) ||
      typeof token !== "string" ||
      token.length !== 101 ||
      !uuid.test(token.slice(0, 36)) ||
      typeof saved !== "number" ||
      saved > now ||
      token !== savedToken(scope, id, saved, result.card, token.slice(0, 36))
    ) {
      withheld++;
      continue;
    }
    if (visible++ < offset || entries.length === size) continue;
    entries.push({
      key: id,
      token,
      card: result.card,
      agents: [] as string[],
      sameRevision: null,
      evidence: token,
    });
  }
  return { entries, withheld, more: visible > offset + size };
}
