import { digest } from "../../projects/identity.ts";
import type { Store } from "../../store/access.ts";
import { hasOrigin, initializeOrigin } from "../../store/origin.ts";

// Reserve space for Forget at admission. Never evict a live marker to
// admit another report. Human-reviewed saves do not consume this budget.
const capacity = 400;
export function reserveReport({ db }: Store, id: string) {
  // A caller can catch a duplicate and commit the surrounding transaction.
  // Preserve the prior catalog when no report will be saved.
  if (db.prepare("SELECT 1 FROM lesson_saved WHERE id=?").get(id))
    throw Error("Report unavailable");
  initializeOrigin(db);
  if (
    db.prepare("SELECT 1 FROM lesson_suppression WHERE id=?").get(id) ||
    db
      .prepare(
        `SELECT 1 WHERE (SELECT count(*) FROM lesson_origin)
      + (SELECT count(*) FROM lesson_suppression) >= ?`,
      )
      .get(capacity)
  )
    throw Error("Report unavailable");
}

// The ID identifies the scoped canonical text. The token distinguishes
// a later save after Forget. Neither identifier is shown to the operator.
function receiptFor(id: string, token: string) {
  return digest(JSON.stringify(["lesson-report-v1", id, token]));
}

export function recordOrigin({ db }: Store, id: string, token: string) {
  const result = db
    .prepare("INSERT INTO lesson_origin(id,token,receipt) VALUES(?,?,?)")
    .run(id, token, receiptFor(id, token));
  if (result.changes !== 1) throw Error("Report unavailable");
}

// Missing metadata is valid only with a reviewed token. Reject a damaged
// or transplanted link rather than inferring a human decision.
export function originReader({ db }: Store) {
  const lookup = hasOrigin(db)
    ? db.prepare(
        "SELECT id,token,receipt FROM lesson_origin WHERE token=? OR id=?",
      )
    : undefined;
  return (id: string, token: string) => {
    const row = lookup?.get(token, id);
    if (!row) return undefined;
    if (
      row.id !== id ||
      row.token !== token ||
      row.receipt !== receiptFor(id, token)
    )
      return null;
    return row.receipt;
  };
}
