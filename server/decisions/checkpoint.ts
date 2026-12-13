import { clean, fields } from "../privacy/filter.ts";
import { record } from "../capture/record.ts";
import type { Store } from "../store/access.ts";
import type { Session } from "../sessions/bind.ts";
export function details(data: unknown) {
  const input = fields(data, [
    "decision",
    "failed",
    "evidence",
    "verification",
    "question",
    "next",
    "interrupted",
  ]);
  const cleanData: Record<string, string> = { next: clean(input.next) };
  for (const key of [
    "decision",
    "failed",
    "evidence",
    "verification",
    "question",
  ])
    if (key in input) cleanData[key] = clean(input[key]);
  if ("interrupted" in input && typeof input.interrupted !== "boolean")
    throw Error("Invalid status");
  return {
    content: JSON.stringify(cleanData),
    status: input.interrupted ? "interrupted" : "ready",
  };
}
export function checkpoint(
  s: Store,
  user: Session,
  revision: string,
  data: unknown,
) {
  const { content, status } = details(data);
  return record(s, user, revision, "checkpoint", content, status);
}
