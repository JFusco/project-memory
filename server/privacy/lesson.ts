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
