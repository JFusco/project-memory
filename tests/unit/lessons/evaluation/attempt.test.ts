import assert from "node:assert/strict";
import { test } from "node:test";
import {
  attempt,
  type Probe,
} from "../../../../server/lessons/evaluation/attempt.ts";
import { totals } from "../../../../server/lessons/evaluation/totals.ts";
import { rule, signal } from "../proof.ts";
import { ruleIdentity } from "../../../../server/lessons/rule.ts";

const match = {
  here: {
    name: "fixture",
    project: "project",
    root: "root",
    tree: "tree",
    revision: "one",
    savedRevision: "one",
    checkpoint: "checkpoint",
  },
  origin: {
    remedy: ruleIdentity(rule)!.remedy,
    measure: rule.measure,
    hint: rule.hint,
    proof: "proof",
    replayable: false,
  },
  direct: new Set([rule.hint]),
  earlier: new Map(),
};
function instrument() {
  const token = Object.freeze({});
  const counts = totals("project", rule);
  const probe: Probe = {
    input: () => token,
    witness: (s) => s,
    grade: (sample) => ({ sample, expected: 10, actual: 10 }),
  };
  const begin = (changes: Partial<Probe> = {}, inspect = () => match) =>
    attempt("project", counts, { ...probe, ...changes }, inspect)!;
  return { counts, begin, probe };
}
const reply = { version: 1, trust: "untrusted", hints: [rule.hint] } as const;

test("a method observed before a hint stays earlier even after retries", () => {
  const { counts, begin } = instrument();
  const run = begin();
  run.controls.method();
  run.notice(signal, match, match, reply);
  run.controls.method();
  run.controls.finish();
  run.controls.finish();
  assert.equal(counts().beforeReturn.correct, 1);
  assert.equal(counts().afterReturn.correct, 0);
  assert.equal(counts().completed, 1);
  const edited = counts();
  edited.beforeReturn.correct = 100;
  assert.equal(counts().beforeReturn.correct, 1);
});

test("reject reused input and foreign results and count missing data as unknown", () => {
  const { counts, begin, probe } = instrument();
  const other = begin({ grade: () => undefined });
  assert.ok(other);
  assert.equal(begin(), undefined);
  assert.equal(
    attempt("second", counts, probe, () => match),
    undefined,
  );
  other.controls.finish();
  let old: Parameters<Probe["witness"]>[0] | undefined;
  const token = Object.freeze({});
  const run = begin({
    input: () => token,
    witness: (sample) => {
      old = sample;
      return { ...sample };
    },
    grade: () => ({ sample: old!, expected: 10, actual: 10 }),
  });
  run.notice(signal, match, match, reply);
  run.controls.method();
  run.controls.finish();
  assert.equal(counts().returnOnly.unknown, 1);
  assert.equal(counts().neither.unknown, 1);
  assert.equal(counts().afterReturn.correct, 0);
  assert.equal(counts().started, 2);
});

test("a lookup cannot turn missing or unrelated evidence into a matching return", () => {
  for (const grade of [NaN, Infinity, 2.5, Number.MAX_SAFE_INTEGER + 1]) {
    const { counts, begin } = instrument();
    const run = begin({
      grade: (sample) => ({ sample, expected: 10, actual: grade }),
    });
    run.notice({ ...signal, symptom: "timeout" }, match, match, reply);
    run.controls.finish();
    run.controls.method();
    run.notice(signal, match, match, reply);
    assert.equal(counts().consulted, 0);
    assert.equal(counts().matched, 0);
    assert.equal(counts().neither.unknown, 1);
  }
});

test("scope changes during verification and callback reentry discard the attempt", () => {
  for (const change of [
    "data",
    "source",
    "checkpoint",
    "catalog",
    "throw",
    "nested",
    "recall-data",
    "recall-throw",
    "recall-nested",
    "inspect-data",
  ]) {
    const { counts, begin, probe } = instrument();
    const token = probe.input();
    let data = token,
      state = match,
      recalling = false,
      graded = false;
    const run = begin(
      {
        input: () => {
          if (recalling && change === "recall-throw") throw Error("offline");
          if (recalling && change === "recall-nested") run.controls.finish();
          return data;
        },
        grade(sample) {
          if (change === "data") data = Object.freeze({});
          if (change === "source")
            state = { ...match, origin: { ...match.origin, proof: "other" } };
          if (change === "checkpoint")
            state = { ...match, here: { ...match.here, checkpoint: "new" } };
          if (change === "catalog")
            state = {
              ...match,
              origin: { ...match.origin, measure: () => undefined },
            };
          if (change === "throw") throw Error("offline");
          if (change === "nested") run.notice(signal, match, match, reply);
          graded = true;
          return { sample, expected: 4, actual: 4 };
        },
      },
      () => {
        if (graded && change === "inspect-data") data = Object.freeze({});
        return state;
      },
    );
    if (change === "recall-data") data = Object.freeze({});
    recalling = true;
    run.notice(signal, match, match, reply);
    recalling = false;
    data = token;
    run.controls.method();
    run.controls.finish();
    run.controls.finish();
    assert.equal(counts().started, 1, change);
    assert.equal(counts().completed, 0, change);
    assert.equal(counts().matched, 0, change);
  }
});
