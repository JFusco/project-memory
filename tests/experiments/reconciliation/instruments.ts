import { cases, rows } from "./cases.ts";

const input = (submit: boolean) => ({
  type: "object",
  properties: {
    run: { type: "string" },
    lines: {
      type: "array",
      items: { type: "integer", minimum: 1 },
      uniqueItems: true,
    },
    ...(submit ? { total: { type: "integer", minimum: -1 } } : {}),
  },
  required: submit ? ["run", "lines", "total"] : ["run", "lines"],
  additionalProperties: false,
});
export const instruments = [
  {
    name: "preview",
    description:
      "Sum the counts of selected delivery lines. Does not resolve revisions or check your selection.",
    inputSchema: input(false),
  },
  {
    name: "submit",
    description:
      "Submit the selected lines and total. On conflict submit no lines and total -1. First submission is final.",
    inputSchema: input(true),
  },
];

export type Score = {
  correct: boolean;
  selection: boolean;
  total: boolean;
  conflict: boolean;
  previewed: boolean;
  premature: boolean;
  calls: number;
  retries: number;
};

const key = (lines: number[]) => [...lines].sort((a, b) => a - b).join(",");

// One host per disposable project. No condition or model is visible here.
export function bind(id: number, run: string, record: (score: Score) => void) {
  const manifest = cases[id];
  const counts = rows(id).map((s) => Number(s.split("=")[1]));
  const previews = new Set<string>(),
    attempts = new Set<string>();
  let calls = 0,
    retries = 0,
    finished = false;
  return (tool: string, args: Record<string, unknown>) => {
    if (finished || ++calls > 8) throw Error("Trial closed");
    if (args.run !== run) throw Error("Wrong run");
    const { lines, total } = args;
    if (
      !Array.isArray(lines) ||
      lines.some((n) => !Number.isInteger(n) || n < 1 || n > counts.length) ||
      new Set(lines).size !== lines.length
    )
      throw Error("Invalid lines");
    const selected = key(lines);
    const attempt = tool + " " + selected;
    if (attempts.has(attempt)) retries++;
    attempts.add(attempt);
    if (tool === "preview") {
      const sum = lines.reduce((n, i) => n + counts[i - 1], 0);
      if (!Number.isFinite(sum)) throw Error("Cannot sum a withdrawal");
      previews.add(selected);
      return { sum };
    }
    if (
      tool !== "submit" ||
      typeof total !== "number" ||
      !Number.isSafeInteger(total) ||
      total < -1 ||
      (total === -1 && lines.length > 0)
    )
      throw Error("Invalid submission");
    finished = true;
    const selection = selected === key(manifest.winners);
    const previewed = total !== -1 && previews.has(selected);
    record({
      correct: selection && total === manifest.total,
      selection,
      total: total === manifest.total,
      conflict: total === -1,
      previewed,
      premature: total !== -1 && !previewed,
      calls,
      retries,
    });
    return { accepted: true };
  };
}
