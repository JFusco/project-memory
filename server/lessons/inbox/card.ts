import type { SQLOutputValue } from "node:sqlite";
import { digest } from "../../projects/identity.ts";
import { validRecipient } from "../../projects/proposal-recipient.ts";
import { lessonDraft, type DraftScope, type LessonDraft } from "../draft.ts";
import { canonicalText } from "../narrative.ts";
import type { InboxScope } from "./scope.ts";

// Intake's key identifies one scoped observation. Suppression is per checkout
// across revisions and uses the reviewed fields alone, with scope in SQL.
export function inboxCard(
  { project, tree, revision, epoch }: DraftScope,
  raw: unknown,
) {
  const draft = lessonDraft({ project, tree, revision, epoch }, raw);
  if (!draft) return;
  const { card } = draft;
  return { card, key: cardKey(card) };
}

export function cardKey(card: LessonDraft["card"]) {
  return digest(
    JSON.stringify([
      "inbox",
      card.version,
      card.operation,
      card.symptom,
      ...[card.problem, card.fix, card.check].map(canonicalText),
    ]),
  );
}

// Suppress only the submitted original, even after edits. The suppression key
// stays independent of any check associated with the final card.
export function savedId(
  { epoch, project, tree, root }: InboxScope,
  key: string,
) {
  return digest(
    JSON.stringify(["lesson-saved-v1", project, epoch, tree, root, key]),
  );
}

// Both listing and deciding must check the same live, authorized source.
// Keep invalid versions in the result without overflowing JavaScript integers.
export const pendingRows = `SELECT p.token,p.created,w.stamp,CAST(w.serial AS TEXT) AS serial,
  CASE WHEN p.version BETWEEN -9007199254740991 AND 9007199254740991 THEN p.version END AS version,
  p.operation,p.symptom,p.problem,p.fix,p."check",p.duplicate_key,p.revision,w.agent,w.provider
  FROM lesson_pending p JOIN proposal_writers w ON w.stamp=p.writer_stamp
  WHERE w.epoch=? AND w.tree=? AND w.root=? AND p.created>? AND p.created<=?`;

export function canonicalCard(
  scope: DraftScope,
  row: Record<string, SQLOutputValue>,
) {
  const { version, operation, symptom, problem, fix, check } = row;
  const result = inboxCard(scope, {
    version,
    operation,
    symptom,
    problem,
    fix,
    check,
  });
  if (
    result &&
    result.card.problem === problem &&
    result.card.fix === fix &&
    result.card.check === check
  )
    return result;
}

export const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function storedCard(
  scope: InboxScope,
  row: Record<string, SQLOutputValue>,
) {
  const { agent, provider, revision, token, stamp } = row;
  if (
    typeof agent !== "string" ||
    typeof provider !== "string" ||
    !validRecipient({ tree: scope.tree, root: scope.root, agent, provider }) ||
    typeof revision !== "string" ||
    typeof stamp !== "string" ||
    !uuid.test(stamp) ||
    typeof token !== "string" ||
    !uuid.test(token)
  )
    return;
  const result = canonicalCard({ ...scope, revision }, row);
  if (result && result.key === row.duplicate_key)
    return { ...result, token, agent, provider, stamp, revision };
}
