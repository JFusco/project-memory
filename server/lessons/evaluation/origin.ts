import type { Rule } from "../rule.ts";
import type { Signal } from "../contract.ts";
import type { Source } from "../source.ts";

// Matching text alone cannot distinguish two tasks or two rules. Only
// observe a single local origin. Null represents no local proof for this signal.
export function origin(
  rows: readonly Record<string, unknown>[],
  binding: Source,
  query: Signal,
  rules: readonly Rule[],
  catalog: ReadonlyMap<string, Rule>,
) {
  if (
    catalog.size !== 1 ||
    rules.filter(
      (r) => r.operation === query.operation && r.symptom === query.symptom,
    ).length !== 1
  )
    return;
  const [[remedy, rule]] = catalog;
  const row = rows[0];
  if (
    row &&
    (rows.length !== 1 ||
      row.remedy !== remedy ||
      typeof row.task !== "string" ||
      row.task === binding.task ||
      row.tree !== binding.owner.tree ||
      row.root !== binding.owner.root)
  )
    return;
  return {
    remedy,
    measure: rule.measure,
    hint: rule.hint,
    replayable: rule.recheckOnRecall === true,
    proof: row ? JSON.stringify([row.source, row.checked, row.revision]) : null,
  };
}
