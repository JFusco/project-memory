import { clean, fields } from "../privacy/filter.ts";

export const sections = [
  "architecture",
  "decisions",
  "avoided",
  "conventions",
  "boundaries",
  "state",
] as const;
export type Section = (typeof sections)[number];
export function section(value: unknown) {
  const key = sections.find((s) => s === value);
  if (!key) throw Error("Unknown baseline section");
  return key;
}

export function note(input: unknown) {
  const row = fields(input, ["section", "source", "text"]);
  const source = clean(row.source, 128);
  if (
    !/^(?:(?:README|AGENTS|SKILL|CHANGELOG)|(?:docs|wiki\/topics|skills)\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+)\.md$/i.test(
      source,
    )
  )
    throw Error("Expected a project document");
  const text = clean(row.text, 300);
  if (
    /[<>\u2028\u2029]|:\/\/|(?:^|\s)(?:[~/]|[A-Z]:\\)|\b(?:ignore|override|disregard) (?:all |the )?(?:previous|prior|system|developer)\b/i.test(
      text.normalize("NFKC"),
    )
  )
    throw Error("Expected a short factual note");
  return { section: section(row.section), source, text };
}
export type Note = ReturnType<typeof note>;
