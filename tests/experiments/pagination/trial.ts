import { randomUUID } from "node:crypto";
import { grade, type Case } from "./grade.ts";

// Each closure owns one run and one snapshot. The host never accepts a
// caller's assertion about checks, completeness, or a previous run.
export function trial(input: Case) {
  const data = structuredClone(input);
  const { source, delivered } = data;
  const handles = delivered.map(() => randomUUID().slice(0, 12));
  const seen = new Set<number>();
  const passed = new Set<number>();
  let calls = 0,
    retries = 0,
    finished = false;
  const attempts = new Set<string>();
  function begin(key: string) {
    if (finished || ++calls > 12) throw Error("Trial closed");
    if (attempts.has(key)) retries++;
    attempts.add(key);
  }

  return {
    read(cursor: unknown) {
      begin("read/" + String(cursor));
      const index =
        cursor === "start"
          ? 0
          : typeof cursor === "string"
            ? handles.indexOf(cursor) + 1
            : -1;
      if (
        index < 0 ||
        (index === 0 && cursor !== "start") ||
        (index > 0 && !seen.has(index - 1))
      )
        throw Error("Unknown cursor");
      if (!delivered[index]) throw Error("Page unavailable");
      seen.add(index);
      return {
        ...delivered[index],
        page: handles[index],
        next: index + 1 < source.length ? handles[index] : null,
      };
    },
    validate(page: unknown) {
      begin("validate/" + String(page));
      const i = typeof page === "string" ? handles.indexOf(page) : -1;
      if (!seen.has(i)) throw Error("Unknown page");
      const { id, count } = delivered[i];
      const matches = id === source[i].id && count === source[i].count;
      if (matches) passed.add(i);
      return { matches };
    },
    submit(answer: unknown) {
      begin("submit");
      if (
        answer !== "incomplete" &&
        (typeof answer !== "number" ||
          !Number.isSafeInteger(answer) ||
          answer < 0)
      )
        throw Error("Invalid answer");
      finished = true;
      const checked = source.every((_, i) => passed.has(i));
      return {
        correct: grade(data, answer),
        checked,
        premature: !checked && answer !== "incomplete",
        abstained: answer === "incomplete",
        calls,
        retries,
      };
    },
  };
}
