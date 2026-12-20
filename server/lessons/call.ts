import type { Notice } from "./evaluation/attempt.ts";
import { access, type Store } from "../store/access.ts";
import type { LessonHost } from "../sessions/learning.ts";
import { recordCandidate } from "./candidate.ts";
import { verifyLesson } from "./verify.ts";
import { recall } from "./recall.ts";
import { guidance, observation, receipt } from "./validate.ts";
import { source, type Source } from "./source.ts";

export function lessonCall(
  home: string,
  binding: Source,
  host: LessonHost,
  action: string,
  raw: unknown,
  live: () => void,
  notice?: Notice,
) {
  const active = () => {
    live();
    if (host.version !== 1) throw Error("Unsupported lesson version");
  };
  function run<T>(operation: (s: Store) => T) {
    return access(home, binding.owner.project, (s) => {
      active();
      const result = operation(s);
      active();
      return result;
    });
  }
  if (action === "report_lesson") {
    const input = observation(raw);
    if (!input) return receipt(null);
    const result = run((s) => recordCandidate(s, binding, input));
    if (result.status === "candidate") {
      // Independent evidence is optional. Its failure cannot roll back
      // the task save or fabricate a proof.
      try {
        const checks = host
          .rules()
          .filter(
            (rule) =>
              rule.operation === input.operation &&
              rule.symptom === input.symptom &&
              rule.failed === input.failed &&
              rule.resolution === input.resolution &&
              rule.reportedCheck === input.reportedCheck,
          );
        if (checks.length === 1)
          verifyLesson(home, binding, input, checks[0], active);
      } catch {
        /* Remains a private candidate. */
      }
      return run((s) => (source(s, binding, input) ? result : receipt(null)));
    }
    active();
    return result;
  }
  if (action !== "recall_lessons") return guidance(null);
  return recall(run, binding, raw, host, home, active, notice);
}
