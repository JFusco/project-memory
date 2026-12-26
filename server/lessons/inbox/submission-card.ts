import { types } from "node:util";
import type { DraftScope } from "../draft.ts";
import { inboxCard } from "./card.ts";

// Accept exactly five plain fields. Never keep client metadata in an incoming card.
export function submissionCard(scope: DraftScope, raw: unknown) {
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
