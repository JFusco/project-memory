import { randomUUID } from "node:crypto";
import { digest } from "../../projects/identity.ts";
import type { Store } from "../../store/access.ts";
import type { LessonDraft } from "../draft.ts";
import { recordOrigin, reserveReport } from "./origin.ts";
import { cardKey, savedId } from "./card.ts";
import { completeGroup, consumeCopies, type Membership } from "./pending.ts";
import {
  isInventoryClaim,
  recordProvenance,
  type InventoryClaim,
} from "./provenance.ts";
import type { InboxScope } from "./scope.ts";

export function alreadySaved({ db }: Store, scope: InboxScope, key: string) {
  const { epoch, tree, root } = scope;
  return !!db
    .prepare(
      "SELECT 1 FROM lesson_saved WHERE id=? AND epoch=? AND tree=? AND root=?",
    )
    .get(savedId(scope, key), epoch, tree, root);
}

// Catch accidental changes to stored fields, including display-only changes.
// This consistency check does not authenticate a local database.
export function savedToken(
  scope: InboxScope,
  id: string,
  at: number,
  card: LessonDraft["card"],
  nonce: string,
  origin: "reviewed" | "reported" = "reviewed",
) {
  const { project, tree, root, epoch } = scope;
  return (
    nonce +
    "." +
    digest(
      JSON.stringify([
        origin === "reported" ? "private-report-v1" : "private",
        nonce,
        id,
        project,
        epoch,
        tree,
        root,
        at,
        card,
      ]),
    )
  );
}

export function saveReviewed(
  s: Store,
  scope: InboxScope,
  group: Membership,
  card: LessonDraft["card"],
  claim?: InventoryClaim,
) {
  if (!s.db.isTransaction) throw Error("Save unavailable");
  if (
    claim !== undefined &&
    (!isInventoryClaim(claim) ||
      card.operation !== "test" ||
      card.symptom !== "incomplete-result")
  )
    return false;
  if (!completeGroup(s, scope, group)) return false;
  const token = insertPrivateLesson(s, scope, group.key, card);
  if (claim) recordProvenance(s, scope, token, claim, group.members);
  consumeCopies(s, scope, group);
  return true;
}

// A low-level write inside the caller’s authorized transaction. Human
// decisions can edit a card. Reports must retain their original key.
export function insertPrivateLesson(
  s: Store,
  scope: InboxScope,
  key: string,
  card: LessonDraft["card"],
  origin: "reviewed" | "reported" = "reviewed",
) {
  if (!s.db.isTransaction) throw Error("Save unavailable");
  const { epoch, tree, root } = scope;
  const id = savedId(scope, key);
  if (origin === "reported") {
    if (key !== cardKey(card)) throw Error("Report unavailable");
    reserveReport(s, id);
  }
  const token = savedToken(scope, id, s.now, card, randomUUID(), origin);
  const saved = s.db
    .prepare(
      `INSERT INTO lesson_saved
 (id,epoch,tree,root,saved,token,version,operation,symptom,problem,fix,"check")
 VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .run(
      id,
      epoch,
      tree,
      root,
      s.now,
      token,
      card.version,
      card.operation,
      card.symptom,
      card.problem,
      card.fix,
      card.check,
    );
  if (saved.changes !== 1) throw Error("Save unavailable");
  if (origin === "reported") recordOrigin(s, id, token);
  return token;
}
