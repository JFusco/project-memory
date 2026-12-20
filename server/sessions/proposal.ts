import { details } from "../decisions/checkpoint.ts";
import { fields } from "../privacy/filter.ts";
import { title } from "../privacy/title.ts";
export type Update = Readonly<Record<string, string | boolean>>;

// Only the immutable, filtered values shown for approval can be saved.
export function proposal(label: string | null, raw: unknown) {
  const { title: name, ...rest } = fields(raw, [
    "decision",
    "evidence",
    "failed",
    "verification",
    "question",
    "next",
    "interrupted",
    ...(label === null ? ["title"] : []),
  ]);
  const value = details(rest);
  const note: Update = Object.freeze({
    ...JSON.parse(value.content),
    ...(value.status === "interrupted" ? { interrupted: true } : {}),
  });
  return { label: label ?? title(name), note };
}
