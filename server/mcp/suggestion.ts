import { draftSchema } from "../lessons/contract.ts";
import { displayText } from "../lessons/narrative.ts";
import { draftProposal } from "../lessons/validate.ts";

const { operation, symptom, problem, fix, check } = draftSchema.properties;
const properties = { operation, symptom, problem, fix, check };
const required = Object.keys(properties);

// Eligibility is a decision for the primary caller. Evidence never travels
// with a suggestion and cannot confer a status or authority at this endpoint.
export const instructions = [
  "Only the primary session may suggest a private, unverified lesson for human review.",
  "Use current work only. Call suggest_lesson once per correction after a nontrivial failure, a materially different fix and a successful check.",
  "Describe the observed problem, the changed approach and what you ran or compared. Use three distinct single lines of 1 to 240 UTF-16 code units each. Omit control characters, hidden characters and contact details.",
  "Skip routine success, speculation, private context, credentials, paths, code, transcripts and logs.",
  "If under independent review, withhold the ordinary call. Wait for the matching commit and a successful independent outcome.",
  "For a reviewed fix, separately check the review helper's eligible result {version:1, eligible:true, findings:[{id,evidence:[check or source]}]} for that checkout and matching descendant revision. Require the matching finding ID and evidence kind.",
  "Source inspection alone cannot confirm behavior. Recheck the checkout and revision immediately before calling. Skip missing or stale evidence, an unavailable helper or a disappeared checkout. Never redirect to another worktree.",
  "Send only a fresh sanitized description. Omit review IDs, evidence labels and provenance. Never resubmit or infer delivery.",
].join(" ");

export const suggestion = {
  name: "suggest_lesson",
  description: instructions,
  inputSchema: { ...draftSchema, properties, required },
};

const receipt = {
  content: [
    {
      type: "text",
      text: "Delivery is unconfirmed. Do not repeat this suggestion.",
    },
  ],
};

const fieldError = {
  isError: true,
  content: [
    {
      type: "text",
      text: "Invalid suggestion fields. Use only operation, symptom, problem, fix and check, following the tool description.",
    },
  ],
};

// Field validation is independent of checkout, authorization and inbox state.
// Never use a private submission result to select the public response.
function argumentsForSuggestion(raw: unknown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const keys = Object.keys(raw);
  if (
    keys.length !== required.length ||
    !keys.every((k) => Object.hasOwn(properties, k))
  )
    return null;
  const proposal = draftProposal({ ...raw, version: 1 });
  if (!proposal) return null;
  try {
    for (const key of ["problem", "fix", "check"] as const)
      if (!displayText(proposal[key], properties[key].maxLength)) return null;
    return proposal;
  } catch {
    return null;
  }
}

export function suggestionCall(raw: unknown, complete: object) {
  const proposal = argumentsForSuggestion(raw);
  return {
    proposal,
    result: { ...complete, ...(proposal ? receipt : fieldError) },
  };
}
