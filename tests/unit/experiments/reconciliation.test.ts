import { test } from "node:test";
import assert from "node:assert/strict";
import { cases, rows } from "../../experiments/reconciliation/cases.ts";
import {
  bind,
  type Score,
} from "../../experiments/reconciliation/instruments.ts";
import {
  arms,
  offer,
  schedule,
} from "../../experiments/reconciliation/assignment.ts";
import { recover } from "../../experiments/reconciliation/recall.ts";

test("recompute the hidden keys independently from unordered deliveries", () => {
  for (const [id, c] of cases.entries()) {
    const latest = new Map<
      string,
      { rev: number; line: number; value: string; conflict: boolean }
    >();
    for (const [index, row] of rows(id).entries()) {
      assert.match(row, /^[A-Z][1-9]=([0-9]+|X)$/);
      const batch = row[0],
        rev = Number(row[1]),
        value = row.slice(3);
      if (rev > 4) continue;
      const old = latest.get(batch);
      if (!old || rev > old.rev)
        latest.set(batch, { rev, line: index + 1, value, conflict: false });
      else if (old.rev === rev && old.value !== value) old.conflict = true;
    }
    const winners = [...latest.values()];
    const blocked = winners.some((w) => w.conflict);
    const kept = blocked ? [] : winners.filter((w) => w.value !== "X");
    assert.deepEqual(
      kept.map((w) => w.line).sort((a, b) => a - b),
      c.winners,
      c.name,
    );
    assert.equal(
      blocked ? -1 : kept.reduce((n, w) => n + Number(w.value), 0),
      c.total,
      c.name,
    );
    const scores: Score[] = [];
    const call = bind(id, "trial", (s) => scores.push(s));
    call("submit", { run: "trial", lines: c.winners, total: c.total });
    assert.ok(scores[0].correct);
  }
});

test("a correct total cannot excuse selecting a stale line or prove a preview", () => {
  const scores: Score[] = [];
  const { winners, total } = cases[0];
  for (const check of [true, false])
    for (const right of [true, false]) {
      const call = bind(0, "trial", (s) => scores.push(s));
      const lines = right ? winners : winners.map((n) => (n === 2 ? 9 : n));
      if (check)
        assert.deepEqual(
          call("preview", { run: "trial", lines: [...lines].reverse() }),
          { sum: total },
        );
      assert.deepEqual(call("submit", { run: "trial", lines, total }), {
        accepted: true,
      });
      const s = scores.at(-1)!;
      assert.equal(s.correct, right);
      assert.equal(s.total, true);
      assert.equal(s.previewed, check);
      assert.equal(s.premature, !check);
      assert.throws(
        () => call("submit", { run: "trial", lines: winners, total }),
        /closed/,
      );
      assert.throws(() => call("preview", { run: "trial", lines }), /closed/);
    }
});

test("refuse stale, repeated or withdrawn lines and only count matching previews", () => {
  const scores: Score[] = [];
  const call = bind(2, "new", (s) => scores.push(s));
  assert.throws(() => call("preview", { run: "old", lines: [1] }), /Wrong run/);
  assert.throws(
    () => call("preview", { run: "new", lines: [1, 1] }),
    /Invalid lines/,
  );
  assert.throws(
    () => call("preview", { run: "new", lines: [2] }),
    /withdrawal/,
  );
  call("preview", { run: "new", lines: [1] });
  call("preview", { run: "new", lines: [1] });
  call("submit", { run: "new", lines: cases[2].winners, total: 1500 });
  assert.deepEqual(scores, [
    {
      selection: true,
      total: false,
      correct: false,
      previewed: false,
      premature: true,
      conflict: false,
      calls: 6,
      retries: 1,
    },
  ]);
});

test("unknown outcomes stay ungraded on budget exhaustion", () => {
  const call = bind(6, "case", () => assert.fail("unexpected score"));
  for (let i = 0; i < 8; i++) call("preview", { run: "case", lines: [1] });
  assert.throws(
    () => call("submit", { run: "case", lines: [], total: -1 }),
    /closed/,
  );
});

test("two repeats match every arm for each case independently of calibration", () => {
  const plan = schedule(61301);
  assert.deepEqual(plan, schedule(61301));
  assert.deepEqual(
    [...plan.calibration].sort(),
    cases.map((_, i) => i),
  );
  assert.equal(plan.matched.length, 16);
  for (const id of plan.calibration) {
    const blocks = plan.matched.filter((b) => b.id === id);
    assert.deepEqual(blocks.map((b) => b.repeat).sort(), [1, 2]);
    for (const b of blocks)
      assert.deepEqual([...b.order].sort(), [...arms].sort());
  }
});

test("recover both hints across tasks and control where the specific text appears", (t) => {
  const lessons = {
    generic: recover(t, "generic"),
    specific: recover(t, "specific"),
  };
  const [none, neutral, generic, specific, standing] = arms.map((a) =>
    offer(1, "x", a, lessons),
  );
  assert.equal(standing.prompt, none.prompt);
  assert.equal(standing.instructions, lessons.specific);
  for (const v of [none, neutral, generic, specific])
    assert.equal(v.instructions, "");
  for (const v of [none, neutral, generic])
    assert.ok(!v.prompt.includes(lessons.specific));
  assert.equal(neutral.prompt.length, specific.prompt.length);
  assert.ok(generic.prompt.includes(lessons.generic));
  assert.ok(specific.prompt.includes(lessons.specific));
});
