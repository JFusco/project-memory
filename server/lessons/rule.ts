import { digest } from "../projects/identity.ts";
import { lessonText } from "../privacy/lesson.ts";
import { signal } from "./validate.ts";
import type { Observation } from "./contract.ts";

type Target = Readonly<{
  project: string;
  tree: string;
  root: string;
  task: string;
  revision: string;
  checkpoint: string;
}>;

// Supplied by application code. Never load rules or executable checks
// from a repository, a message or a memory entry.
export type Rule = Readonly<
  Pick<
    Observation,
    "operation" | "symptom" | "failed" | "resolution" | "reportedCheck"
  > & {
    revision: number;
    hint: string;
    // Trusted host only. Opt in only for a bounded, read-only comparison
    // against the pinned commit, independent of any particular writer.
    recheckOnRecall?: true;
    measure: (
      target: Target,
    ) =>
      | { target: Target; expected: number; before: number; after: number }
      | undefined;
  }
>;

export function ruleIdentity(rule: Rule) {
  try {
    const {
      operation,
      symptom,
      failed,
      resolution,
      reportedCheck,
      hint,
      revision,
    } = rule;
    if (
      !Number.isSafeInteger(revision) ||
      revision < 1 ||
      typeof rule.measure !== "function" ||
      !lessonText(hint, 160) ||
      [failed, resolution, reportedCheck].includes(hint) ||
      !signal({ version: 1, operation, symptom }) ||
      ![failed, resolution, reportedCheck].every((text) =>
        lessonText(text, 240),
      )
    )
      return;
    const problem = digest(
      JSON.stringify([
        operation,
        symptom,
        failed.normalize("NFKC").toLowerCase(),
      ]),
    );
    const method = digest(JSON.stringify([problem, resolution, reportedCheck]));
    const remedy = digest(
      JSON.stringify([
        problem,
        failed,
        resolution,
        reportedCheck,
        hint,
        revision,
      ]),
    );
    return { problem, method, remedy };
  } catch {
    return;
  }
}
