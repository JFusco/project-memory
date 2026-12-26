import { basename } from "node:path";
import type { SQLOutputValue } from "node:sqlite";
import { digest } from "../../projects/identity.ts";
import {
  sources,
  sourceId,
  validStamp,
  type DesktopSource,
} from "../../projects/desktop-sources.ts";
import type { Queue } from "../../store/desktop-queue.ts";
import { maintain } from "../../retention/desktop.ts";
import { submissionCard } from "../inbox/submission-card.ts";
import { fingerprint } from "./stage.ts";

const pageSize = 8;

// Limit integer conversion on malformed rows. Such entries still take up space
// and are counted as withheld instead of preventing review of other drafts.
function projection(q: Queue) {
  return `SELECT ref,stamp,CASE WHEN created<=9007199254740991 THEN created END created,
 fingerprint,revision,version=1 AS supported,operation,symptom,problem,fix,"check"
 FROM ${q.schema}.desktop_drafts WHERE state='draft'`;
}

function snapshot(
  q: Queue,
  now: number,
  grants: DesktopSource[],
  row: Record<string, SQLOutputValue>,
) {
  const {
    stamp,
    ref,
    created,
    revision,
    operation,
    symptom,
    problem,
    fix,
    check,
  } = row;
  const grant = grants.find((g) => g.stamp === stamp);
  if (
    !grant ||
    !validStamp(ref) ||
    typeof revision !== "string" ||
    typeof created !== "number" ||
    created > now ||
    !row.supported
  )
    return;
  const result = submissionCard(
    { ...grant, revision },
    { operation, symptom, problem, fix, check },
  );
  if (
    !result ||
    result.card.problem !== problem ||
    result.card.fix !== fix ||
    result.card.check !== check ||
    fingerprint(q, grant.stamp, result.key) !== row.fingerprint
  )
    return;
  const draft = {
    version: 1,
    operation: result.card.operation,
    symptom: result.card.symptom,
    problem,
    fix,
    check,
  } as const;
  const binding = digest(
    JSON.stringify([
      q.location,
      q.generation,
      grant.stamp,
      sourceId(grant),
      ref,
      created,
      revision,
      draft,
      row.fingerprint,
    ]),
  );
  const label = basename(grant.root)
    .replace(/[\p{Default_Ignorable_Code_Point}\u2800]/gu, "")
    .trim();
  return {
    draft,
    grant,
    created,
    revision,
    ref,
    binding,
    project: label && label.length <= 255 ? label : "Checkout",
  };
}

export type OfferedDraft = NonNullable<ReturnType<typeof snapshot>>;

export function desktopPage(
  q: Queue,
  page: number,
  now: number,
  requested?: string,
) {
  maintain(q, now);
  const { grants } = sources(q);
  const rows = q.db
    .prepare(projection(q) + " ORDER BY created DESC,ref LIMIT ? OFFSET ?")
    .all(pageSize + 1, page * pageSize);
  const targets = rows
    .slice(0, pageSize)
    .flatMap((row) => snapshot(q, now, grants, row) ?? []);
  const items = targets.map(({ binding, project, draft, created }) => ({
    ref: binding,
    project,
    problem: draft.problem,
    created,
  }));
  // Intake is concurrent. Resolve a moved row against its complete binding
  // only on a miss, without exposing the row nonce to the host.
  let entry = targets.find((t) => t.binding === requested);
  if (requested && !entry) {
    for (const row of q.db.prepare(projection(q) + " LIMIT 4000").iterate()) {
      const candidate = snapshot(q, now, grants, row);
      if (candidate?.binding === requested) {
        entry = candidate;
        break;
      }
    }
  }
  const counts = q.db
    .prepare(
      `SELECT COUNT(*) AS n, SUM(state='draft') AS pending FROM ${q.schema}.desktop_drafts GROUP BY stamp`,
    )
    .all();
  const capacity =
    counts.reduce((n, r) => n + Number(r.n), 0) >= 4000
      ? "installation"
      : counts.some((r) => Number(r.n) >= 400)
        ? "combined"
        : counts.some((r) => Number(r.pending) >= 200)
          ? "pending"
          : "available";
  return {
    entry,
    value: {
      state: "list" as const,
      ...(grants.length === 0 && !rows.length
        ? { setup: "no-approvals" as const }
        : {}),
      items,
      withheld: Math.min(pageSize, rows.length) - items.length,
      more: rows.length > pageSize,
      capacity,
    },
  };
}

// The row can move to another page while someone edits. Only the exact
// original row and enrollment under the same queue generation can be used.
export function revalidate(q: Queue, offer: OfferedDraft, now: number) {
  maintain(q, now);
  const row = q.db.prepare(projection(q) + " AND ref=?").get(offer.ref);
  if (
    !row ||
    snapshot(q, now, sources(q).grants, row)?.binding !== offer.binding
  )
    throw Error("Stale");
}
