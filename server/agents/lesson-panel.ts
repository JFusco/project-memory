import { isInventoryClaim } from "../lessons/inbox/provenance.ts";
import type { Measurement } from "../lessons/inbox/measurement.ts";
import type { LessonChoice } from "../lessons/inbox/decide.ts";
import type { Correction } from "../lessons/draft.ts";
import type { ReviewItem, ReviewKind } from "../lessons/inbox/review.ts";
import { fields } from "../privacy/filter.ts";

export type PanelItem = Omit<ReviewItem, "ref" | "blocked"> & {
  measurement?: Measurement;
  reportReceipt?: string;
  hintOptIn?: true;
  correction?: Correction;
  project: string;
  checkout: string;
  folder: string;
  kind: ReviewKind;
};
export function panelChoice(
  raw: unknown,
  kind: ReviewKind,
): LessonChoice | null {
  const save = (raw as Record<string, unknown>)?.action === "save";
  const { action, operation, symptom, problem, fix, check, claim } = fields(
    raw,
    save
      ? ["action", "operation", "symptom", "problem", "fix", "check", "claim"]
      : ["action"],
  );
  if (action === "cancel") return null;
  if (
    kind === "pending" &&
    action === "save" &&
    typeof operation === "string" &&
    typeof symptom === "string" &&
    typeof problem === "string" &&
    typeof fix === "string" &&
    typeof check === "string"
  ) {
    const result = { action, operation, symptom, problem, fix, check } as const;
    if (!Object.hasOwn(raw as object, "claim")) return result;
    if (
      isInventoryClaim(claim) &&
      operation === "test" &&
      symptom === "incomplete-result"
    )
      return { ...result, claim };
  }
  if (
    (kind === "pending" && action === "dismiss") ||
    (kind === "saved" && action === "forget")
  )
    return { action };
  throw Error("Invalid panel reply");
}
