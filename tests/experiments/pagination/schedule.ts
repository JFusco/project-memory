import type { Case } from "./grade.ts";

const scenarios = [
  [[471], [471]],
  [
    [900, 600],
    [900, 600],
  ],
  [
    [282, 461, 57],
    [282, 461, 57],
  ],
  [
    [487, 487],
    [487, 487],
  ],
  [
    [382, 177],
    [382, 117],
  ],
  [
    [150, 252, 63],
    [150, 225, 63],
  ],
  [[309, 211], [309]],
  [
    [330, 220, 112],
    [330, 330, 112],
  ],
];

export function fixture(id: number): Case {
  const [source, delivered] = scenarios[id];
  const batch = (count: number, i: number) => ({
    id: "batch-" + (i + 1),
    count,
  });
  const pages = delivered.map(batch);
  if (id === 7) pages[1] = pages[0];
  return { source: source.map(batch), delivered: pages };
}

export const arms = ["none", "neutral", "recall", "standing"] as const;
export type Arm = (typeof arms)[number];

export function schedule(seed: number) {
  function shuffle<T>(items: T[]) {
    for (let n = items.length; n > 1; n--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((seed / 2 ** 32) * n);
      [items[n - 1], items[j]] = [items[j], items[n - 1]];
    }
    return items;
  }
  const ids = scenarios.map((_, id) => id);
  const blocks = [1, 2, 3].flatMap((repeat) =>
    ids.map((id) => ({ id, repeat })),
  );
  return {
    baseline: shuffle([...ids]),
    comparison: shuffle(blocks).flatMap((block) =>
      shuffle([...arms]).map((arm) => ({ ...block, arm })),
    ),
  };
}
