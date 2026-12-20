import { randomUUID } from "node:crypto";
import { access, type Store } from "../../store/access.ts";
import { hasShares, initializeShares } from "../../store/sharing.ts";
import { hasProofs } from "../../store/proof.ts";
import {
  withSource,
  type Proposal,
  type Card,
  type Project,
} from "./eligible.ts";

function decision(s: Store) {
  if (!hasShares(s.db)) return null;
  const stamp = s.db
    .prepare("SELECT stamp FROM lesson_decision WHERE id=1")
    .get()?.stamp;
  if (!stamp) throw Error("Decision unavailable");
  return stamp;
}

function invalidate(s: Store) {
  initializeShares(s.db);
  s.db
    .prepare("INSERT OR REPLACE INTO lesson_decision VALUES(1,?)")
    .run(randomUUID());
}

// Supply only a trusted local human interface. Never delegate this callback
// to a model, tool, repository file or calling client.
export function approveShare(p: Proposal, confirm: (card: Card) => boolean) {
  const start = performance.now();
  const review = withSource(p, null, (s, view) => ({
    ...view,
    stamp: decision(s),
  }));
  if (!review || confirm(review.card) !== true) return false;
  return (
    withSource(p, null, (s, view) => {
      if (
        performance.now() - start >= 120000 ||
        view.approval !== review.approval ||
        decision(s) !== review.stamp
      )
        return false;
      const { source, to } = p;
      if (
        hasShares(s.db) &&
        (s.db
          .prepare(
            "SELECT count(*) AS n FROM lesson_shares WHERE source=? AND destination<>?",
          )
          .get(source, to.project)?.n as number) >= 20
      )
        return false;
      invalidate(s);
      s.db
        .prepare("INSERT OR REPLACE INTO lesson_shares VALUES(?,?,?)")
        .run(source, to.project, view.approval);
      return true;
    }) === true
  );
}

// Revocation does not need a readable recipient, a live rule or a working checkout.
// Rotate the decision stamp even if a first-time confirmation is still pending.
export function revokeShare(
  from: Project,
  source: string,
  destination: string,
) {
  return access(from.home, from.project, (s) => {
    if (!hasProofs(s.db)) return false;
    invalidate(s);
    return (
      s.db
        .prepare("DELETE FROM lesson_shares WHERE source=? AND destination=?")
        .run(source, destination).changes === 1
    );
  });
}
