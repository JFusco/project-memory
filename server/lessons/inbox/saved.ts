import type { Store } from "../../store/access.ts";
import { originReader } from "./origin.ts";
import { canonicalCard, savedId, uuid } from "./card.ts";
import { inventoryHintClaim } from "./provenance.ts";
import { savedToken } from "./save.ts";
import type { InboxScope } from "./scope.ts";

// Both projections validate the exact private card and save token. Recall
// reads only the newest 64 opted-in rows and never returns their text.
function* saves(
  { db, now }: Store,
  scope: InboxScope,
  revision: string,
  hints: boolean,
) {
  const { epoch, tree, root } = scope;
  // Take the window before validating its contents. Malformed rows use
  // positions too, but oversized fields must never cross into JS in recall.
  const scoped =
    "SELECT * FROM lesson_saved WHERE epoch=? AND tree=? AND root=?";
  const source = hints
    ? `(${scoped} AND EXISTS (SELECT 1 FROM lesson_provenance p
     WHERE p.token=lesson_saved.token AND p.claim=?)
    ORDER BY saved DESC,id LIMIT 64) AS recent
    WHERE operation='test' AND symptom='incomplete-result'
    AND octet_length(id)=64 AND octet_length(token)=101
    AND octet_length(problem)<=960 AND octet_length(fix)<=960 AND octet_length("check")<=960
    AND instr(problem,char(0))=0 AND instr(fix,char(0))=0 AND instr("check",char(0))=0`
    : `(${scoped}) AS recent`;
  const rows = db
    .prepare(
      `SELECT id,token,
   CASE WHEN saved BETWEEN 0 AND 9007199254740991 THEN saved END AS saved,
   CASE WHEN version=1 THEN 1 END AS version,operation,symptom,problem,fix,"check"
   FROM ${source} ORDER BY recent.saved DESC,id`,
    )
    .iterate(epoch, tree, root, ...(hints ? [inventoryHintClaim] : []));
  const receiptFor = originReader({ db, now });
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
      saved > now
    ) {
      yield null;
      continue;
    }
    const receipt = receiptFor(id, token);
    if (
      receipt === null ||
      (receipt && (hints || id !== savedId(scope, result.key))) ||
      token !==
        savedToken(
          scope,
          id,
          saved,
          result.card,
          token.slice(0, 36),
          receipt ? "reported" : "reviewed",
        )
    ) {
      yield null;
      continue;
    }
    yield { key: id, token, card: result.card, receipt };
  }
}

// The saved ID tracks the original suggestion. A later edit can conflict
// even when the clock or receipt prevents displaying that saved version.
// Restrict the comparison to this checkout and never return withheld fields.
export function containsSavedText(
  { db }: Store,
  scope: InboxScope,
  revision: string,
  keys: ReadonlySet<string>,
) {
  const rows = db
    .prepare(
      `SELECT version,operation,symptom,problem,fix,"check" FROM lesson_saved
     WHERE epoch=? AND tree=? AND root=? AND version=1
       AND octet_length(problem)<=960 AND octet_length(fix)<=960 AND octet_length("check")<=960
       AND instr(problem,char(0))=0 AND instr(fix,char(0))=0 AND instr("check",char(0))=0`,
    )
    .iterate(scope.epoch, scope.tree, scope.root);
  for (const row of rows) {
    const result = canonicalCard({ ...scope, revision }, row);
    if (result && keys.has(result.key)) return true;
  }
  return false;
}

export function* savedHintTokens(
  s: Store,
  scope: InboxScope,
  revision: string,
) {
  for (const row of saves(s, scope, revision, true)) if (row) yield row.token;
}

// Only validated saves occupy page positions. Count withheld rows across
// the checkout without retaining them.
export function savedPage(
  s: Store,
  scope: InboxScope,
  revision: string,
  offset: number,
  size: number,
) {
  const entries = [];
  let withheld = 0;
  let visible = 0;
  for (const row of saves(s, scope, revision, false)) {
    if (!row) {
      withheld++;
      continue;
    }
    if (visible++ < offset || entries.length === size) continue;
    entries.push({
      ...row,
      agents: [] as string[],
      sameRevision: null,
      evidence: row.token,
    });
  }
  return { entries, withheld, total: visible, more: visible > offset + size };
}
