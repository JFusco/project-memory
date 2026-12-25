import { privateLessonText } from "../privacy/lesson.ts";

// Refuse controls, hidden characters and line breaks before whitespace cleanup.
const hidden =
  /[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\p{Zl}\p{Zp}\u2800]/u;

// Placeholders that report nothing. Sentences using the same words remain.
const empty = new Set([
  "unknown",
  "none",
  "nothing",
  "na",
  "n a",
  "tbd",
  "todo",
  "pending",
  "skipped",
  "same",
  "same as above",
  "see above",
  "idk",
  "no idea",
  "not applicable",
]);
const unchecked =
  /^(?:it |(?:the )?(?:tests?|checks?) )?(?:was |were |is |are |has |have |had |did |do |does |been |still )*(?:not|never|un|no)(?: |-)?(?:yet )?(?:been )?(?:test|tested|check|checked|verified|run|validated|confirmed)(?: (?:the )?(?:tests?|checks?))?(?: yet)?$/;
const noChecks =
  /^no (?:tests?|checks?)(?: (?:(?:was|were|have been|has been) )?run)?(?: yet)?$/;
const skippedChecks = /^(?:the )?(?:tests?|checks?) (?:was |were )?skipped$/;

// Preserve case and fold only spacing, full-width ASCII and Latin ligatures.
export function displayText(value: string, limit: number) {
  if (!value.isWellFormed() || value.length > limit || hidden.test(value))
    return null;
  const text = value
    .replace(/[\ufb00-\ufb06\uff01-\uff5e]/gu, (char) => char.normalize("NFKC"))
    .replace(/\s+/gu, " ")
    .trim()
    .normalize("NFC");
  if (text !== text.normalize("NFKC")) return null;
  // Check dash-separated labels while preserving punctuation in display text.
  return privateLessonText(text, limit) &&
    privateLessonText(text.replace(/\p{Dash}/gu, "-"), limit)
    ? text
    : null;
}

// Case- and spacing-insensitive form used for equivalence and identity.
export const canonicalText = (text: string) =>
  text.normalize("NFKC").toLowerCase().replace(/\s+/gu, " ").trim();

export function placeholder(text: string, field: "problem" | "fix" | "check") {
  const words = canonicalText(text)
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\b(was|were|is|are|has|have|had|did|do|does)n t\b/g, "$1 not")
    .trim();
  if (!words || empty.has(words)) return true;
  // A skipped test can itself be the failure being reported.
  if (
    field === "problem" &&
    /\b(?:tests?|checks?)\b/u.test(words) &&
    /\b(?:run|skipped)\b/u.test(words)
  )
    return false;
  return (
    unchecked.test(words) || noChecks.test(words) || skippedChecks.test(words)
  );
}

// A reported check names something that was run or compared.
export function substantive(text: string) {
  const words = new Intl.Segmenter("und", { granularity: "word" });
  let count = 0;
  for (const { isWordLike, segment } of words.segment(text)) {
    if (isWordLike && /\p{L}/u.test(segment) && ++count === 2) return true;
  }
  return false;
}
