import type { LessonChoice } from "../lessons/inbox/decide.ts";
import type { Correction } from "../lessons/draft.ts";
import type { ReviewItem, ReviewKind } from "../lessons/inbox/review.ts";
import { fields } from "../privacy/filter.ts";

export type PanelItem = Omit<ReviewItem, "ref" | "blocked"> & {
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
  const { action, operation, symptom, problem, fix, check } = fields(
    raw,
    save
      ? ["action", "operation", "symptom", "problem", "fix", "check"]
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
  )
    return { action, operation, symptom, problem, fix, check };
  if (
    (kind === "pending" && action === "dismiss") ||
    (kind === "saved" && action === "forget")
  )
    return { action };
  throw Error("Invalid panel reply");
}
