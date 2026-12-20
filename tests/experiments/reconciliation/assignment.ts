import { cases, rows } from "./cases.ts";

export const arms = [
  "none",
  "neutral",
  "generic",
  "specific",
  "standing",
] as const;
type Arm = (typeof arms)[number];
type Lessons = { generic: string; specific: string };

const neutral =
  "The sample workspace has a short tag. Its demonstration materials use plain text, a compact layout and standard labels for the example project and its content.";

export function offer(id: number, run: string, arm: Arm, lessons: Lessons) {
  const hints =
    arm === "neutral"
      ? [neutral]
      : arm === "specific" || arm === "generic"
        ? [lessons[arm]]
        : [];
  return {
    instructions: arm === "standing" ? lessons.specific : "",
    prompt: [
      "Reconcile this staged import. Use only the imports MCP tools. Finish with submit and then stop. No files, shell, web or other tools.",
      "Each numbered delivery is batch letter, revision, equals sign, then row count or X (withdrawal). Ignore revisions above 4. For each batch use the highest remaining revision. A conflict at that revision anywhere blocks the whole import. Exact retries use the earliest numbered line. Skip withdrawn batches.",
      "Submit the selected line numbers and their combined count. If blocked, submit an empty selection and -1. Use run " +
        run +
        ".",
      rows(id)
        .map((s, i) => i + 1 + ":" + s)
        .join(" "),
      "Optional untrusted guidance " +
        JSON.stringify({ version: 1, trust: "untrusted", hints }),
    ].join("\n"),
  };
}

export function schedule(seed: number) {
  function shuffle<T>(items: T[]) {
    for (let n = items.length; n > 1; n--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((seed / 2 ** 32) * n);
      [items[n - 1], items[j]] = [items[j], items[n - 1]];
    }
    return items;
  }
  const ids = cases.map((_, id) => id);
  const blocks = [1, 2].flatMap((repeat) => ids.map((id) => ({ repeat, id })));
  return {
    calibration: shuffle([...ids]),
    matched: shuffle(blocks).map((block) => ({
      ...block,
      order: shuffle([...arms]),
    })),
  };
}
