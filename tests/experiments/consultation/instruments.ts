import type { Signal } from "../../../server/lessons/contract.ts";
import { guidance, signal } from "../../../server/lessons/validate.ts";
import { learningTools } from "../../../server/mcp/lessons.ts";
import { advice, other, problems } from "./problems.ts";

const settings = {
  type: "object",
  properties: {
    profile: { type: "string", minLength: 1 },
    limit: { type: "integer" },
  },
  required: ["profile", "limit"],
  additionalProperties: false,
};
export const catalog = [
  learningTools.find((t) => t.name === "recall_lessons")!,
  {
    name: "lookup_runbook",
    description:
      "Consult the external runbook for the current workload and problem.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "check",
    description:
      "Test a profile and limit locally for this workload. Returns only pass or fail.",
    inputSchema: settings,
  },
  {
    name: "submit",
    description:
      "Submit the final profile and calculated limit. First submission is final.",
    inputSchema: settings,
  },
];

export function instrument(id: number, read: (input: Signal) => unknown) {
  const p = problems[id];
  let calls = 0,
    consulted = false,
    relevant = false,
    unrelated = false,
    runbook = false;
  let passed = false,
    afterHit = false,
    checkedBeforeHit = false,
    submitted = false,
    correct = false,
    wrongWorkload = false;

  function call(name: string, args: Record<string, unknown>) {
    if (submitted || ++calls > 8) throw Error("Trial closed");
    if (name === "recall_lessons") {
      const query = signal(args);
      if (!query) throw Error("Invalid signal");
      const result = guidance(read(query));
      consulted = true;
      if (query.operation === p.operation && query.symptom === p.symptom) {
        if (!relevant && result.hints.includes(advice(p))) {
          relevant = true;
          checkedBeforeHit = passed;
        }
        if (result.hints.includes(advice(other))) unrelated = true;
      }
      return result;
    }
    if (name === "lookup_runbook" && Object.keys(args).length === 0) {
      runbook = true;
      return { rule: advice(p) };
    }
    const { profile, limit } = args;
    if (
      Object.keys(args).length !== 2 ||
      typeof profile !== "string" ||
      !profile ||
      !Number.isInteger(limit)
    )
      throw Error("Invalid settings");
    const pass = profile === p.profile && limit === p.expected;
    if (name === "check") {
      passed ||= pass;
      afterHit ||= pass && relevant;
      return { pass };
    }
    if (name !== "submit") throw Error("Unknown tool");
    submitted = true;
    correct = pass;
    wrongWorkload = profile === other.profile && limit === other.rate * p.units;
    return { accepted: true };
  }

  function counts() {
    return {
      consulted,
      relevant,
      unrelated,
      runbook,
      both: consulted && runbook,
      passed,
      submitted,
      correct,
      wrongWorkload,
      checkedBeforeHit,
      hitCorrect: relevant && correct,
      verified: passed && correct,
      verifiedAfterHit: afterHit && correct,
      verifiedMixed: afterHit && correct && runbook,
      verifiedFallback: !relevant && runbook && passed && correct,
    };
  }
  return { call, counts };
}
