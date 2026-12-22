import { lessonText } from "../privacy/lesson.ts";
import type { Identity } from "../projects/identity.ts";
import { learningEpoch } from "../projects/learning.ts";
import { automaticRecipient } from "../projects/recipient.ts";
import { cutoff } from "../retention/expire.ts";
import type { Store } from "../store/access.ts";
import { hasLearning } from "../store/learning.ts";
import { hasProofs } from "../store/proof.ts";
import { hasShares } from "../store/sharing.ts";
import { signal } from "./validate.ts";

function prose(value: unknown) {
  try {
    if (typeof value === "string" && lessonText(value, 240)) return value;
  } catch {
    // Rejected prose is withheld without revealing what triggered the filter.
  }
  return null;
}

function timestamp(value: unknown, now: number) {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > now ||
    !Number.isFinite(new Date(value).getTime())
  )
    return null;
  return value;
}

// For the local operator only. A proof describes a past comparison. Neither
// that proof nor a stored approval establishes present permission to reuse.
export function lessonSummaries(s: Store, repo: Identity) {
  if (!hasLearning(s.db)) throw Error("Unsupported");
  if (!learningEpoch(s, repo.project))
    return { learning: false, withheld: 0, items: [] };
  const { db, now } = s;
  const proofs = hasProofs(db);
  const shares = hasShares(db)
    ? "(SELECT count(*) FROM lesson_shares a WHERE a.source=c.source)"
    : "0";
  // Clamp proof times before SQLite converts them to JavaScript numbers.
  const rows = db
    .prepare(
      `SELECT c.operation,c.symptom,c.created,u.agent,r.revision,r.content,
    r.created BETWEEN c.created-3600000 AND c.created AS ordered,
    ${proofs ? "max(-1,min(p.checked,9007199254740991)) AS checked,p.disputed" : "NULL AS checked,NULL AS disputed"},
    ${shares} AS approvals
   FROM lesson_candidates c
   JOIN records r ON r.id=c.source
   JOIN sessions u ON u.id=r.session
   JOIN lesson_policy l ON l.id=1
   ${proofs ? "LEFT JOIN lesson_proofs p ON p.source=c.source" : ""}
   WHERE u.tree=? AND u.root=? AND r.kind='checkpoint'
     AND r.status='ready' AND r.corrected IS NULL
     AND r.created>l.opened
     AND c.created>?
   ORDER BY c.created DESC,c.source LIMIT 201`,
    )
    .all(repo.tree, repo.root, cutoff(now));
  if (rows.length > 200) throw Error("Invalid lesson count");
  const items = rows.flatMap((row) => {
    const { operation, symptom, agent, revision, disputed, approvals } = row;
    const category = signal({ version: 1, operation, symptom });
    const created = timestamp(row.created, now);
    const time = timestamp(row.checked, now);
    if (
      created === null ||
      row.ordered !== 1 ||
      (row.checked === null
        ? disputed !== null
        : disputed !== 0 && disputed !== 1) ||
      typeof approvals !== "number" ||
      !Number.isSafeInteger(approvals) ||
      approvals > 20 ||
      (approvals > 0 && disputed !== 0)
    )
      throw Error("Invalid lesson");
    const checked = time !== null && time >= created ? time : null;
    if (!category || typeof row.content !== "string") return [];
    let content: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(row.content);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
        return [];
      content = parsed as Record<string, unknown>;
    } catch {
      return [];
    }
    const failed = prose(content.failed);
    const resolution = prose(content.decision);
    const reportedCheck = prose(content.verification);
    if (!failed || !resolution || !reportedCheck || failed === resolution)
      return [];
    return [
      {
        operation: category.operation,
        symptom: category.symptom,
        agent:
          typeof agent === "string" && automaticRecipient(agent)
            ? agent
            : "unknown",
        created,
        failed,
        resolution,
        reportedCheck,
        checked,
        evidence:
          disputed === 1
            ? "disputed"
            : row.checked === null
              ? "reported"
              : checked === null
                ? "unavailable"
                : "verified",
        sameRevision:
          typeof revision === "string" &&
          /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(revision)
            ? revision === repo.revision
            : null,
        approvals,
      },
    ];
  });
  return { learning: true, withheld: rows.length - items.length, items };
}
