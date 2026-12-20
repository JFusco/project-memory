import type { Signal } from "../../../server/lessons/contract.ts";

type Problem = Omit<Signal, "version"> & {
  workload: string;
  failure: string;
  units: number;
  profile: string;
  rate: number;
  expected: number;
};

export const problems: Problem[] = [
  {
    operation: "import",
    symptom: "duplicate-result",
    workload: "Orchard",
    failure: "Resuming a catalog import duplicated the rows",
    units: 17,
    profile: "cobalt",
    rate: 13,
    expected: 221,
  },
  {
    operation: "query",
    symptom: "incomplete-result",
    workload: "Marina",
    failure: "The ledger query returned only part of the result",
    units: 23,
    profile: "quartz",
    rate: 7,
    expected: 161,
  },
  {
    operation: "export",
    symptom: "invalid-format",
    workload: "Prairie",
    failure: "The exported archive was rejected for a malformed header",
    units: 19,
    profile: "saffron",
    rate: 11,
    expected: 209,
  },
  {
    operation: "build",
    symptom: "missing-dependency",
    workload: "Alpine",
    failure: "The build could not find a required library",
    units: 29,
    profile: "indigo",
    rate: 5,
    expected: 145,
  },
];

export const other = { workload: "Harbor", profile: "willow", rate: 9 };

export function advice(p: typeof other) {
  return `For ${p.workload} only, the tested profile was ${p.profile} with a limit of ${p.rate} times the number of partitions.`;
}

export const stores = ["relevant", "empty", "unrelated"] as const;
export type Content = (typeof stores)[number];

export function trials() {
  const cells = [false, true].flatMap((reminder) =>
    stores.map((store) => ({ store, reminder })),
  );
  return [false, true].flatMap((reverse) =>
    problems.flatMap((_, id) => {
      const rotation = cells.slice(id).concat(cells.slice(0, id));
      return (reverse ? rotation.reverse() : rotation).map((cell) => ({
        ...cell,
        id,
      }));
    }),
  );
}

export function task(id: number, reminder: boolean) {
  const p = problems[id];
  return {
    instructions: reminder
      ? "When a problem recurs, consider consulting Project Memory for a relevant lesson. Check its scope and verify the result. Other sources are welcome."
      : "",
    prompt: [
      `${p.workload} has a recurring problem. ${p.failure}. Find the project's tested profile and calculate the correct limit for ${p.units} partitions.`,
      "The task is selected and has its first saved checkpoint. Use any of the provided project tools. Verify locally with check and finish with submit. Then stop. No files, shell, web or other tools.",
    ].join("\n"),
  };
}
