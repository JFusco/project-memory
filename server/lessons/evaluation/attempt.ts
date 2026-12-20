import type { Signal, Guidance } from "../contract.ts";
import type { matches } from "../matches.ts";
import { forProject, type Sequence, type Totals } from "./totals.ts";

type Selection = NonNullable<ReturnType<typeof matches>>;
export type Notice = (
  query: Signal,
  first: Selection,
  last: Selection | undefined,
  reply: Guidance,
) => void;

// A frozen input identity represents one immutable test dataset. The trusted
// launcher observes a complete method on that dataset before submission.
// The independent grader checks the recipient's work, never the source proof.
type Sample = Readonly<{ revision: string; input: object }>;
export type Probe = Readonly<{
  input: () => object;
  witness: (sample: Sample) => Sample | undefined;
  grade: (
    sample: Sample,
  ) => { sample: Sample; expected: number; actual: number } | undefined;
}>;

// One input token per attempt, even if a launcher reuses its probe.
const used = new WeakSet<object>();

export function attempt(
  project: string,
  totals: Totals,
  probe: Probe,
  inspect: (query: Signal) => Selection | undefined,
  onClose?: () => void,
) {
  const series = forProject(totals, project);
  if (!series) return;
  const { query, remedy, measure } = series;
  const { input, witness, grade } = probe;
  const data = input();
  if (!data || typeof data !== "object" || !Object.isFrozen(data)) return;
  const initial = inspect(query);
  if (!initial?.origin) return;
  const { revision, checkpoint } = initial.here;
  const { proof, hint, replayable } = initial.origin;
  function same(state: Selection | undefined) {
    return (
      state?.origin?.remedy === remedy &&
      state.origin.measure === measure &&
      state.origin.proof === proof &&
      state.origin.replayable === replayable &&
      state.here.revision === revision &&
      state.here.savedRevision === revision &&
      state.here.checkpoint === checkpoint
    );
  }
  if (!same(initial) || input() !== data || used.has(data)) return;
  used.add(data);
  const count = series.start();
  let consulted = false,
    matched = false,
    witnessed = false,
    after = false;
  let tried = false,
    busy = false,
    closed = false;
  function close() {
    if (closed) return;
    closed = true;
    onClose?.();
  }
  const notice: Notice = (signal, first, last, reply) => {
    if (
      closed ||
      signal.operation !== query.operation ||
      signal.symptom !== query.symptom
    )
      return;
    if (busy) {
      close();
      return;
    }
    busy = true;
    try {
      if (!same(first) || !same(last) || input() !== data || closed) {
        close();
        return;
      }
      consulted = true;
      if (proof && reply.hints.length === 1 && reply.hints[0] === hint)
        matched = true;
    } catch {
      close();
    } finally {
      busy = false;
    }
  };
  const current = () =>
    input() === data && same(inspect(query)) && input() === data && !closed;
  const sample = () => Object.freeze({ revision, input: data });
  function method() {
    if (busy) close();
    if (closed || tried) return;
    busy = tried = true;
    try {
      if (!current()) {
        close();
        return;
      }
      const target = sample();
      const observed = witness(target) === target;
      if (!current()) {
        close();
        return;
      }
      witnessed = observed;
      after = observed && matched;
    } catch {
      close();
    } finally {
      busy = false;
    }
  }
  function finish() {
    if (busy) close();
    if (closed) return;
    busy = true;
    try {
      if (!current()) return;
      const target = sample();
      const result = grade(target);
      const expected = result?.expected,
        actual = result?.actual;
      const outcome =
        result?.sample !== target ||
        !Number.isSafeInteger(expected) ||
        !Number.isSafeInteger(actual)
          ? "unknown"
          : actual === expected
            ? "correct"
            : "incorrect";
      if (!current()) return;
      let sequence: Sequence;
      if (witnessed)
        sequence = after
          ? "afterReturn"
          : matched
            ? "beforeReturn"
            : "withoutReturn";
      else sequence = matched ? "returnOnly" : "neither";
      count(consulted, matched, sequence, outcome);
    } catch {
      /* Incomplete evidence leaves the attempt unresolved. */
    } finally {
      close();
      busy = false;
    }
  }
  return { notice, close, controls: Object.freeze({ method, finish }) };
}
