import { ruleIdentity, type Rule } from "../rule.ts";

type Grade = "correct" | "incorrect" | "unknown";
export type Sequence =
  "neither" | "returnOnly" | "withoutReturn" | "beforeReturn" | "afterReturn";
const bucket = () => ({ correct: 0, incorrect: 0, unknown: 0 });
const counters = () => ({
  started: 0,
  completed: 0,
  consulted: 0,
  matched: 0,
  returnOnly: bucket(),
  neither: bucket(),
  withoutReturn: bucket(),
  beforeReturn: bucket(),
  afterReturn: bucket(),
});

// The host keeps the read function. Neither task identifiers nor individual
// outcomes accumulate here. One series belongs to one project and rule.
function tally(project: string, rule: Rule) {
  const id = ruleIdentity(rule);
  if (!id) throw Error("Invalid evaluation rule");
  const counts = counters();
  const read = () => structuredClone(counts);
  return {
    read,
    project,
    remedy: id.remedy,
    measure: rule.measure,
    query: Object.freeze({
      version: 1,
      operation: rule.operation,
      symptom: rule.symptom,
    }),
    start() {
      counts.started++;
      return (
        consulted: boolean,
        matched: boolean,
        sequence: Sequence,
        grade: Grade,
      ) => {
        counts.completed++;
        if (consulted) counts.consulted++;
        if (matched) counts.matched++;
        counts[sequence][grade]++;
      };
    },
  };
}
export type Totals = () => ReturnType<typeof counters>;
const series = new WeakMap<Totals, ReturnType<typeof tally>>();
export function totals(project: string, rule: Rule): Totals {
  const aggregate = tally(project, rule);
  series.set(aggregate.read, aggregate);
  return aggregate.read;
}
export function forProject(read: Totals, project: string) {
  const result = series.get(read);
  return result?.project === project ? result : undefined;
}
