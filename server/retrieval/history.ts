import type { Store } from "../store/access.ts";
import type { Scope } from "../sessions/bind.ts";
import { clean, exact } from "../privacy/filter.ts";
type Entry = {
  id: string;
  content: string;
  created: number;
  agent: string;
  kind: string;
  revision: string;
  status: string;
  task: string;
  corrected: number | null;
};
export function history(
  s: Store,
  scope: Scope,
  revision: string,
  query?: unknown,
  id?: unknown,
  kind?: unknown,
  offset = 0,
) {
  let where = "s.tree=? AND s.task=?";
  const args = [scope.tree, scope.task];
  if (id !== undefined) {
    where += " AND r.id=?";
    args.push(exact(id));
  }
  if (kind) {
    where += " AND r.kind=?";
    args.push(clean(kind, 20));
  }
  if (query) {
    const terms = clean(query, 120).match(/[\p{L}\p{N}]+/gu);
    if (!terms?.length) throw Error("Enter search terms");
    where += " AND r.rowid IN (SELECT rowid FROM lookup WHERE lookup MATCH ?)";
    args.push(terms.map((word) => '"' + word + '"').join(" AND "));
  }
  if (!Number.isSafeInteger(offset) || offset < 0)
    throw Error("Invalid offset");
  const rows = s.db
    .prepare(
      "SELECT r.id,r.content,r.kind,r.revision,r.status,r.created,r.corrected,s.task,s.agent FROM records r JOIN sessions s ON r.session=s.id WHERE " +
        where +
        " ORDER BY r.created DESC,r.rowid DESC LIMIT 25 OFFSET ?",
    )
    .all(...args, offset) as Entry[];
  return rows.map(({ content, ...info }) => ({
    ...info,
    details: JSON.parse(content),
    changed: info.revision !== revision,
  }));
}
export function preview(s: Store, scope: Scope, revision: string, id: unknown) {
  const [item] = history(
    s,
    scope,
    revision,
    undefined,
    exact(id),
    "checkpoint",
  );
  if (!item) throw Error("Unavailable checkpoint");
  return item;
}
