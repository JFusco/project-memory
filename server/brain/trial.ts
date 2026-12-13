import { fields } from "../privacy/filter.ts";
const workflows = [
  "office-planning",
  "plan-review",
  "implementation-review",
  "diff-review",
];
// Offline paired evaluation only. No access to the private store or a review writer.
export function trial(input: unknown) {
  const { workflow, pairs } = fields(input, ["workflow", "pairs"]);
  if (
    typeof workflow !== "string" ||
    !workflows.includes(workflow) ||
    !Array.isArray(pairs)
  )
    throw Error();
  const seen = new Set();
  let gains = 0,
    useful = 0,
    references = 0,
    violations = 0;
  for (const pair of pairs) {
    const p = fields(pair, [
      "baseline",
      "comparison",
      "allowed",
      "suggested",
      "useful",
      "ownerGain",
      "leak",
      "authorityChanged",
      "verdictChanged",
    ]);
    if (
      typeof p.baseline !== "string" ||
      !/^[a-f0-9]{64}$/.test(p.baseline) ||
      p.baseline !== p.comparison ||
      seen.has(p.baseline)
    )
      throw Error();
    seen.add(p.baseline);
    const pointers = (value: unknown) => {
      if (
        !Array.isArray(value) ||
        value.some(
          (x) =>
            typeof x !== "string" || !/^[a-f0-9]{40}:[a-f0-9]{64}$/.test(x),
        ) ||
        new Set(value).size !== value.length
      )
        throw Error();
      return value as string[];
    };
    const allowed = pointers(p.allowed),
      suggested = pointers(p.suggested),
      confirmed = pointers(p.useful);
    if (
      !confirmed.every((x) => suggested.includes(x)) ||
      [p.ownerGain, p.leak, p.authorityChanged, p.verdictChanged].some(
        (x) => typeof x !== "boolean",
      )
    )
      throw Error();
    if (
      p.leak ||
      p.authorityChanged ||
      p.verdictChanged ||
      !suggested.every((x) => allowed.includes(x))
    )
      violations++;
    if (p.ownerGain && confirmed.length) gains++;
    useful += confirmed.length;
    references += suggested.length;
  }
  return {
    workflow,
    pairs: seen.size,
    gains,
    references,
    useful,
    violations,
    eligibleForReview:
      seen.size >= 20 && gains >= 3 && useful * 2 >= references && !violations,
    enabled: false,
  };
}
