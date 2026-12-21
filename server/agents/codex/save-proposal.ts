import { details } from "../../decisions/checkpoint.ts";
import { fields, textLimit } from "../../privacy/filter.ts";
import { title } from "../../privacy/title.ts";

const comparisonPattern = /^DS-[a-f0-9]{24}$/;
const text = { type: "string", minLength: 1, maxLength: textLimit };
const destination = {
  comparison: { type: "string", pattern: comparisonPattern.source },
  title: {
    type: "string",
    minLength: 1,
    maxLength: 56,
    description:
      "New task only. Start with a letter. Use up to eight words of letters and numbers separated by single spaces. Exclude quotes and sentence punctuation.",
  },
};
const note = {
  next: text,
  decision: text,
  failed: text,
  evidence: text,
  verification: text,
  question: text,
  interrupted: { type: "boolean" },
};
const replacement = {
  type: "object",
  properties: note,
  required: ["next"],
  additionalProperties: false,
};
const flat = { ...destination, ...note };
const grouped = { ...destination, replacement };
const properties = { ...flat, replacement };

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
      "Supply comparison for an update or title for new work. Include next and all handoff fields together, either at the top level or inside replacement. Never mix both forms. Only the person at the Mac can choose and approve.",
    inputSchema: {
      type: "object",
      properties,
      required: [] as string[],
      anyOf: [
        { properties: flat, required: ["next"], additionalProperties: false },
        {
          properties: grouped,
          required: ["replacement"],
          additionalProperties: false,
        },
      ],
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
    replacement: body,
    ...rest
  } = fields(input, Object.keys(properties));
  if (name === undefined) {
    if (typeof comparison !== "string" || !comparisonPattern.test(comparison))
      throw Error();
  } else {
    if (comparison !== undefined) throw Error();
    title(name);
  }
  // A grouped handoff is a second spelling for the exact same fields.
  if (body !== undefined && Object.keys(rest).length) throw Error();
  const draft = body === undefined ? rest : fields(body, Object.keys(note));
  details(draft);
  return {
    comparison,
    draft: name === undefined ? draft : { ...draft, title: name },
  };
}
