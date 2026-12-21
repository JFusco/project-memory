import { details } from "../../decisions/checkpoint.ts";
import { fields, textLimit } from "../../privacy/filter.ts";
import { title } from "../../privacy/title.ts";

const comparisonPattern = /^DS-[a-f0-9]{24}$/;
const text = { type: "string", minLength: 1, maxLength: textLimit };
const properties = {
  comparison: { type: "string", pattern: comparisonPattern.source },
  title: {
    type: "string",
    minLength: 1,
    maxLength: 56,
    description:
      "New task only. Start with a letter. Use up to eight words of letters and numbers separated by single spaces. Exclude quotes and sentence punctuation.",
  },
  next: text,
  decision: text,
  failed: text,
  evidence: text,
  verification: text,
  question: text,
  interrupted: { type: "boolean" },
};
export const saveTools = [
  {
    name: "prepare_save",
    description:
      "Only on explicit request. Show this number in the chat before proposing a save.",
    inputSchema: {
      type: "object",
      properties: {},
      required: [] as string[],
      additionalProperties: false,
    },
  },
  {
    name: "propose_save",
    description:
      "Propose one complete handoff. Supply the last comparison for an update or a title for new work. Omit unused fields. Only the person at the Mac can choose and approve.",
    inputSchema: {
      type: "object",
      properties,
      required: ["next"],
      oneOf: [{ required: ["comparison"] }, { required: ["title"] }],
      additionalProperties: false,
    },
  },
];

// Validate before opening a panel. Only the actual selection supplies a label.
export function saveProposal(input: unknown) {
  const {
    comparison,
    title: name,
    ...rest
  } = fields(input, Object.keys(properties));
  if (name === undefined) {
    if (typeof comparison !== "string" || !comparisonPattern.test(comparison))
      throw Error();
  } else {
    if (comparison !== undefined) throw Error();
    title(name);
  }
  details(rest);
  return {
    comparison,
    draft: name === undefined ? rest : { ...rest, title: name },
  };
}
