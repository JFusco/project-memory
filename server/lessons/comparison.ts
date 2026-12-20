import { ruleIdentity, type Rule } from "./rule.ts";

// Undefined means there was no usable measurement. Only a complete
// comparison can establish success or contradict a proposed fix.
export function compare(
  rule: Rule,
  remedy: string,
  target: Parameters<Rule["measure"]>[0],
) {
  const result = rule.measure(target);
  if (!result || result.target !== target) return;
  const { expected, before, after } = result;
  if (
    ![expected, before, after].every(Number.isSafeInteger) ||
    ruleIdentity(rule)?.remedy !== remedy
  )
    return;
  return before !== expected && after === expected;
}
