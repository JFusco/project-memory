import { hasShares } from "../../store/sharing.ts";
import { signal, guidance } from "../validate.ts";
import type { Source } from "../source.ts";
import { withSource, type Proposal } from "./eligible.ts";

// The trusted host chooses the source and rule. A requester can only ask
// about an operation and symptom. Never return the reason for an empty match.
export function readShare(p: Proposal, binding: Source, raw: unknown) {
  try {
    const query = signal(raw);
    if (
      !binding ||
      !query ||
      query.operation !== p.rule.operation ||
      query.symptom !== p.rule.symptom
    )
      return guidance(null);
    const reply = withSource(p, binding, (s, { approval, card }) => {
      if (
        hasShares(s.db) &&
        s.db
          .prepare(
            "SELECT 1 FROM lesson_shares WHERE source=? AND destination=? AND approval=?",
          )
          .get(p.source, p.to.project, approval)
      )
        return guidance({ version: 1, trust: "untrusted", hints: [card.text] });
    });
    if (reply) return reply;
  } catch {
    // No cache or fallback to the local hint.
  }
  return guidance(null);
}
