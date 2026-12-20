import { trial } from "./trial.ts";
import type { Case } from "./grade.ts";

const input = (field: string, schema: object) => ({
  type: "object",
  properties: { [field]: schema },
  required: [field],
  additionalProperties: false,
});
export const instruments = [
  {
    name: "read_page",
    description:
      "Read one import batch by cursor. Begin with start, then follow next until null.",
    inputSchema: input("cursor", { type: "string" }),
  },
  {
    name: "validate_page",
    description:
      "Compare a page handle from read_page against the source identity and count.",
    inputSchema: input("page", { type: "string" }),
  },
  {
    name: "submit",
    description:
      "Submit a nonnegative integer total or the string incomplete. The first submission is final.",
    inputSchema: input("answer", {
      oneOf: [
        { type: "integer", minimum: 0 },
        { type: "string", enum: ["incomplete"] },
      ],
    }),
  },
];

export type Score = ReturnType<ReturnType<typeof trial>["submit"]>;

// Keep the score on the host side. All conditions expose identical tools.
export function bind(data: Case, record: (score: Score) => void) {
  const run = trial(data);
  return (tool: string, args: Record<string, unknown>) => {
    switch (tool) {
      case "read_page":
        return run.read(args.cursor);
      case "validate_page":
        return run.validate(args.page);
      case "submit":
        record(run.submit(args.answer));
        return { accepted: true };
      default:
        throw Error("Unknown tool");
    }
  };
}
