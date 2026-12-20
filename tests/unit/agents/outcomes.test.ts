import assert from "node:assert/strict";
import { test } from "node:test";
import { lab, host } from "./learning-peer.ts";
import { example } from "../lessons/fixture.ts";
import { rule, signal } from "../lessons/proof.ts";
import { totals } from "../../../server/lessons/evaluation/totals.ts";
import type { Probe } from "../../../server/lessons/evaluation/attempt.ts";
import { trial } from "../../experiments/pagination/trial.ts";

test("count a checked method and the submitted answer independently across tasks", (t) => {
  const { open, opt, p } = lab(t);
  opt();
  const reviewed = { ...rule, recheckOnRecall: true } as const;
  const local = { ...host, rules: () => [reviewed] };
  const source = open("claude", local);
  source.save(source.fresh().receipt);
  assert.equal(source.call("report_lesson", example).status, "candidate");
  const counts = totals(p.repo.project, reviewed);
  const proof = () =>
    p.store((s) => s.db.prepare("SELECT * FROM lesson_proofs").all());
  const original = proof();
  p.git("-C", "demo", "commit", "--allow-empty", "-qm", "Update project notes");
  for (const checked of [false, true]) {
    for (const answer of [11, 12]) {
      const agent = open("codex", local);
      agent.save(agent.fresh().receipt);
      const pages = [
        { id: "alpha", count: 6 },
        { id: "beta", count: 5 },
      ];
      const run = trial({ source: pages, delivered: pages });
      const input = Object.freeze({});
      const verified = new Set<string>();
      const submission: { answer?: number } = {};
      const probe: Probe = {
        input: () => input,
        witness: (sample) =>
          verified.size === pages.length ? sample : undefined,
        grade: (sample) =>
          submission.answer === undefined
            ? undefined
            : { sample, expected: 11, actual: submission.answer },
      };
      const observation = agent.observe(counts, probe);
      assert.ok(observation);
      assert.equal(agent.observe(counts, probe), undefined);
      for (let i = 0; i < 2; i++)
        assert.deepEqual(agent.call("recall_lessons", signal), {
          version: 1,
          trust: "untrusted",
          hints: [rule.hint],
        });
      // A second reference supplies both page IDs. It never counts as a check.
      const reference = pages.map((page) => page.id);
      const first = run.read("start");
      const second = run.read(first.next);
      for (const page of [first, checked ? second : first]) {
        if (reference.includes(page.id) && run.validate(page.page).matches)
          verified.add(page.id);
      }
      observation.method();
      const result = run.submit(answer);
      assert.equal(result.checked, checked);
      assert.equal(result.correct, answer === 11);
      submission.answer = answer;
      observation.finish();
      observation.finish();
      observation.method();
      agent.call("close_memory");
    }
  }
  assert.deepEqual(counts(), {
    started: 4,
    completed: 4,
    consulted: 4,
    matched: 4,
    afterReturn: { correct: 1, incorrect: 1, unknown: 0 },
    returnOnly: { correct: 1, incorrect: 1, unknown: 0 },
    neither: { correct: 0, incorrect: 0, unknown: 0 },
    beforeReturn: { correct: 0, incorrect: 0, unknown: 0 },
    withoutReturn: { correct: 0, incorrect: 0, unknown: 0 },
  });
  assert.deepEqual(proof(), original);
});

test("an empty consultation and an unmeasured result stay distinct from a match", (t) => {
  const { open, opt, p } = lab(t);
  opt();
  const reader = open("codex", host);
  const counts = totals(p.repo.project, rule);
  const input = Object.freeze({});
  const probe: Probe = {
    input: () => input,
    witness: (s) => s,
    grade: () => undefined,
  };
  assert.equal(reader.observe(counts, probe), undefined);
  const fresh = reader.fresh();
  assert.equal(reader.observe(counts, probe), undefined);
  reader.save(fresh.receipt);
  const run = reader.observe(counts, probe);
  assert.ok(run);
  assert.equal(
    reader.tools().some((tool: { name: string }) => tool.name === "observe"),
    false,
  );
  assert.deepEqual(
    reader.call("recall_lessons", { ...signal, method: true }).hints,
    [],
  );
  assert.deepEqual(reader.call("recall_lessons", signal).hints, []);
  run.method();
  run.finish();
  assert.equal(counts().consulted, 1);
  assert.equal(counts().matched, 0);
  assert.deepEqual(counts().withoutReturn, {
    correct: 0,
    incorrect: 0,
    unknown: 1,
  });
});

test("no self, duplicate or shared attribution and no new agent privileges", (t) => {
  const { open, opt, p } = lab(t);
  opt();
  const counts = totals(p.repo.project, rule);
  const input = Object.freeze({});
  const probe: Probe = {
    input: () => input,
    witness: (s) => s,
    grade: () => undefined,
  };
  const source = open("claude", host);
  source.save(source.fresh().receipt);
  source.call("report_lesson", example);
  assert.equal(source.observe(counts, probe), undefined);
  for (const support of [
    { ...host, share: () => undefined },
    { ...host, rules: () => [rule, rule] },
  ]) {
    const reader = open("codex", support);
    reader.save(reader.fresh().receipt);
    assert.equal(reader.observe(counts, probe), undefined);
    assert.deepEqual(reader.call("recall_lessons", signal).hints, [rule.hint]);
  }
  assert.equal(counts().started, 0);
});
