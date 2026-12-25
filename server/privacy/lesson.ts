import { clean } from "./filter.ts";

// Keep paths, contact details and line boundaries out of lesson prose.
export function lessonText(value: string, limit: number) {
  const normalized = value.normalize("NFKC");
  return (
    value.isWellFormed() &&
    value === clean(value, limit) &&
    normalized.length <= limit &&
    !/[/\\@\p{Zl}\p{Zp}]/u.test(normalized)
  );
}

// Only complete descriptions can bypass the credential-word ban. Allowing
// arbitrary prefixes or suffixes would also allow an adjacent credential.
const descriptions = [
  /^resetting (?:(?:a|the) )?password (?:failed|worked|timed out)\.?$/i,
  /^(?:the )?password (?:reset|prompt|validation|check) (?:failed|worked|timed out)\.?$/i,
  /^(?:check|checked|verify|verified|read|omit|omitted|fix|fixed) (?:the )?password (?:prompt|label|field|reset|validation)\.?$/i,
  /^(?:the )?(?:api |access )?token (?:has |had )?expired\.?$/i,
  /^(?:refresh|refreshed|renew|renewed|rotate|rotated) (?:the )?(?:api |access )?tokens?\.?$/i,
];

// Require a full description for pagination identifiers and shell commands.
const technicalDescriptions = [
  /^(?:run|ran|use|used) pwd(?: (?:before|after) (?:the )?(?:import|export|build|test|install|deployment|migration)| (?:from|in|inside) (?:the )?(?:container|checkout|project|workspace|terminal))?[.!?]?$/i,
  /^(?:add|added|check|checked|drop|dropped|remove|removed|rename|renamed|update|updated) (?:the )?(?:nextToken|pageToken) (?:helper|field|parameter|argument|property|variable|key|cursor)[.!?]?$/i,
  /^(?:the )?(?:nextToken|pageToken) (?:helper|field|parameter|argument|property|variable|key|cursor) was (?:added|dropped|removed|renamed|updated)[.!?]?$/i,
  /^(?:rename|renamed) (?:the )?(?:nextToken|pageToken) to (?:nextCursor|pageCursor)[.!?]?$/i,
  /^(?:pass|passed) (?:the )?(?:nextToken|pageToken) to the (?:next|following) request[.!?]?$/i,
  /^(?:check|checked) pwd output(?: first)?[.!?]?$/i,
];

// Normalize markup around role labels. Retain ordinary noun phrases.
const roleLabel =
  /\b(?:user|human|assistant|developer|tool result)\s*:|(?<!\p{L} the )\bsystem\s*:|(?<!^(?:the )?build )\btool\s*:/iu;
const markup = /[_*~`[\](){}<>"“”'‘’]+/gu;

// Compact labels can have both a prefix and a suffix. Test the entire
// label, keeping word boundaries so “sec retry” does not become “secret”.
const credential =
  /token|pass ?word|passwd|pass ?phrase|secret|credential|cookie|authorization|bearer|(?:api|access|private|master|encryption) ?key|pwd/iu;

export function privateLessonText(value: string, limit: number) {
  if (!value.isWellFormed() || value.length > limit) return false;
  if (descriptions.some((pattern) => pattern.test(value))) return true;
  if (technicalDescriptions.some((pattern) => pattern.test(value)))
    return lessonText(value, limit);
  if (
    roleLabel.test(value.replace(markup, " ").trim()) ||
    roleLabel.test(value.replace(markup, ""))
  )
    return false;
  if (credential.test(value.replace(/[^\p{L}\p{N} ]/gu, ""))) return false;
  return lessonText(value, limit);
}
