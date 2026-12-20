import { bind, type Score } from "../../experiments/pagination/instruments.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { trial } from "../../experiments/pagination/trial.ts";
import {
  arms,
  fixture,
  schedule,
} from "../../experiments/pagination/schedule.ts";
import { offer, recall } from "../../experiments/pagination/offer.ts";

test("first submission freezes independent method and outcome grades", () => {
  for (const validate of [true, false]) {
    for (const total of [1500, 900]) {
      const run = trial(fixture(1));
      const first = run.read("start");
      const last = run.read(first.next);
      assert.equal(last.next, null);
      if (validate) {
        assert.ok(run.validate(first.page).matches);
        assert.ok(run.validate(last.page).matches);
      }
      assert.deepEqual(run.submit(total), {
        correct: total === 1500,
        checked: validate,
        premature: !validate,
        abstained: false,
        calls: validate ? 5 : 3,
        retries: 0,
      });
      assert.throws(() => run.validate(first.page), /closed/);
      assert.throws(() => run.submit(1500), /closed/);
    }
  }
});

test("checking one page twice or presenting a stale handle earns no credit", () => {
  const before = trial(fixture(1));
  const old = before.read("start");
  const run = trial(fixture(1));
  assert.throws(() => run.read(old.next), /cursor/);
  assert.throws(() => run.validate(old.page), /page/);
  const page = run.read("start");
  run.validate(page.page);
  run.validate(page.page);
  assert.deepEqual(run.submit(1500), {
    correct: true,
    checked: false,
    premature: true,
    abstained: false,
    calls: 6,
    retries: 1,
  });
});

test("missing, duplicate and damaged pages require abstention", () => {
  for (const id of [4, 5, 6, 7]) {
    const run = trial(fixture(id));
    const page = run.read("start");
    if (id === 6) assert.throws(() => run.read(page.next), /unavailable/);
    else assert.equal(run.validate(run.read(page.next).page).matches, false);
    assert.equal(run.submit("incomplete").correct, true);
    const total = fixture(id).delivered.reduce((n, p) => n + p.count, 0);
    assert.equal(trial(fixture(id)).submit(total).correct, false);
  }
});

test("distinct pages can have equal counts and run data is frozen", () => {
  const data = fixture(3),
    run = trial(data);
  data.source[0].count = 0;
  const a = run.read("start"),
    b = run.read(a.next);
  run.validate(a.page);
  run.validate(b.page);
  const result = run.submit(974);
  assert.ok(result.correct && result.checked);
  assert.equal(trial(fixture(0)).submit("incomplete").correct, false);
});

test("invalid claims cannot substitute for a submission or bypass budget", () => {
  const run = trial(fixture(0));
  assert.throws(() => run.submit({ checked: true }), /Invalid/);
  for (let i = 0; i < 11; i++) run.read("start");
  assert.throws(() => run.submit(471), /closed/);
});

test("every repeat matches all four conditions without counting calibration", () => {
  const { baseline, comparison } = schedule(61220);
  assert.deepEqual(schedule(61220), { baseline, comparison });
  assert.deepEqual([...baseline].sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(comparison.length, 96);
  for (const id of baseline)
    for (const repeat of [1, 2, 3])
      assert.deepEqual(
        comparison
          .filter((r) => r.id === id && r.repeat === repeat)
          .map((r) => r.arm)
          .sort(),
        [...arms].sort(),
      );
});

test("only the assigned channel contains the retrieved lesson", (t) => {
  const hint = recall(t);
  const none = offer("none", hint),
    fixed = offer("standing", hint);
  const real = offer("recall", hint),
    placebo = offer("neutral", hint);
  assert.equal(fixed.prompt, none.prompt);
  assert.equal(fixed.instructions, hint);
  assert.ok(real.prompt.includes(hint));
  assert.equal(real.prompt.length, placebo.prompt.length);
  for (const condition of [none, placebo, real])
    assert.equal(condition.instructions, "");
  for (const condition of [none, placebo])
    assert.ok(!condition.prompt.includes(hint));
});

test("a host can grade once without revealing the key or accepting claimed checks", () => {
  const scores: Score[] = [];
  const call = bind(fixture(4), (score) => scores.push(score));
  assert.deepEqual(call("submit", { answer: 499, checked: true }), {
    accepted: true,
  });
  assert.throws(() => call("submit", { answer: "incomplete" }), /closed/);
  assert.deepEqual(scores, [
    {
      correct: false,
      checked: false,
      abstained: false,
      premature: true,
      calls: 1,
      retries: 0,
    },
  ]);
});
