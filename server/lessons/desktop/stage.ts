import { createHmac, randomUUID } from "node:crypto";
import { types } from "node:util";
import { changed } from "../../retention/desktop.ts";
import type { Queue } from "../../store/desktop-queue.ts";
import { inboxCard } from "../inbox/card.ts";
import type { DraftScope } from "../draft.ts";
import { capacity } from "./capacity.ts";

// Accept exactly five plain fields. Never keep client metadata in a draft.
export function desktopCard(scope: DraftScope, raw: unknown) {
  if (
    !raw ||
    typeof raw !== "object" ||
    types.isProxy(raw) ||
    Object.getPrototypeOf(raw) !== Object.prototype ||
    Reflect.ownKeys(raw).length !== 5
  )
    return;
  const entries = [];
  for (const key of ["operation", "symptom", "problem", "fix", "check"]) {
    const field = Object.getOwnPropertyDescriptor(raw, key);
    if (
      !field?.enumerable ||
      !("value" in field) ||
      typeof field.value !== "string"
    )
      return;
    entries.push([key, field.value]);
  }
  const result = inboxCard(scope, {
    ...Object.fromEntries(entries),
    version: 1,
  });
  if (!result) return;
  const { problem, fix, check } = result.card;
  const quoted =
    /[`{}]|=>|\b(?:console\.|function\s+\w+\s*\(|(?:const|var|let)\s+\w+\s*=|(?:system|user|assistant|stderr|stdout|debug|warn|info):)|\b[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}\b/iu;
  const reviewId = /\b(?:FIND\p{Dash}\d{3,}|CHECK\p{Dash}\d+\p{Dash}\d+)\b/iu;
  const logLine =
    /^\[?\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:[.,]\d+)?(?:\s?(?:Z|[+-]\d{2}:?\d{2}))?\]?\s*\[?(?:trace|debug|info|warn(?:ing)?|error|fatal|critical)\b/iu;
  if (
    [problem, fix, check].some(
      (s) => quoted.test(s) || reviewId.test(s) || logLine.test(s),
    )
  )
    return;
  return result;
}

export function fingerprint(q: Queue, stamp: string, key: string) {
  return createHmac("sha256", q.salt)
    .update(JSON.stringify([stamp, key]))
    .digest("hex");
}

// Every eligible attempt including a repeat uses one hourly admission.
export function stage(
  q: Queue,
  stamp: string,
  revision: string,
  result: NonNullable<ReturnType<typeof desktopCard>>,
  now: number,
) {
  if (capacity(q, stamp) !== "available") return;
  const { version, operation, symptom, problem, fix, check } = result.card;
  q.db.prepare("INSERT INTO desktop_rate VALUES(?,?)").run(stamp, now);
  q.db
    .prepare(
      `INSERT INTO desktop_drafts
    (ref,stamp,created,fingerprint,state,revision,version,operation,symptom,problem,fix,"check")
    VALUES(?,?,?,?,'draft',?,?,?,?,?,?,?) ON CONFLICT(stamp,fingerprint) DO NOTHING`,
    )
    .run(
      randomUUID(),
      stamp,
      now,
      fingerprint(q, stamp, result.key),
      revision,
      version,
      operation,
      symptom,
      problem,
      fix,
      check,
    );
  changed(q);
}
