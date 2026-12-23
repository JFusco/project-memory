import { suggestion, suggestionCall } from "./suggestion.ts";

export const desktopDraft = {
  name: "prepare_lesson",
  description: [
    "Only the primary Codex Desktop conversation may prepare a private unassigned draft for review on this Mac.",
    "Call once after reproducing a nontrivial failure, applying a materially different fix and passing a relevant behavioral check in this conversation.",
    "For a reviewed repair, call only when the current conversation already establishes an accepted finding, the applied correction, a passing behavioral check and a successful independent recheck of this revision.",
    "Skip pending reviews, stale or missing evidence, routine work, speculation, automation and background work. Never invoke a helper, inspect review artifacts, start another review, wait for a result or interrupt the user for this tool.",
    "Describe the problem, fix and reported check in three distinct sanitized single lines of up to 240 UTF-16 code units each. Omit private details, credentials, paths, code, logs, transcripts, IDs and review evidence.",
    "Delivery is unconfirmed. Never retry, claim a save or infer verification.",
  ].join(" "),
  inputSchema: suggestion.inputSchema,
};

export type WorkspaceFilter = (metadata: unknown) => string | undefined;

export function desktopCall(raw: unknown, complete: object, checkout?: string) {
  const { proposal, result } = suggestionCall(raw, complete);
  if (!proposal || !checkout) return { result };
  const { operation, symptom, problem, fix, check } = proposal;
  return {
    result,
    proposal: { checkout, draft: { operation, symptom, problem, fix, check } },
  };
}
