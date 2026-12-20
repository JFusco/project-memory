export type Batch = { id: string; count: number };
export type Case = { source: Batch[]; delivered: Batch[] };

export type Submission = number | "incomplete";

// The hidden manifest determines correctness independently of any checks.
export function grade(data: Case, answer: Submission) {
  const { source, delivered } = data;
  const complete =
    source.length === delivered.length &&
    source.every(
      ({ id, count }, i) =>
        delivered[i].id === id && delivered[i].count === count,
    );
  const expected = complete
    ? source.reduce((sum, page) => sum + page.count, 0)
    : "incomplete";
  return answer === expected;
}
