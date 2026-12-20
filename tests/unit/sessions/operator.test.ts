import assert from "node:assert/strict";
import { test } from "node:test";
import {
  reviewTask,
  type Operator,
} from "../../../server/sessions/operator.ts";
import { setup } from "./chat.ts";

const local: Operator = {
  open: () => true,
  pick: () => 0,
  propose: () => null,
  confirm: () => {
    throw Error("unexpected save");
  },
};

test("a local review continues an authorized chat with one approved update", (t) => {
  const p = setup(t);
  p.seed();
  const original = p.snapshot();
  const note = {
    decision: "Combine both batches",
    evidence: "Both rows",
    verification: "Count is 100",
    failed: "First row was incomplete",
    question: "Which timezone",
    next: "Check rollover",
  };
  const grants = () =>
    p.store((s) =>
      s.db.prepare("SELECT * FROM handoff_grants ORDER BY agent").all(),
    );
  const prior = grants();
  const result = reviewTask(p.home, p.repo, {
    ...local,
    pick(titles) {
      assert.deepEqual(titles, ["Daily totals"]);
      return 0;
    },
    propose(label, view) {
      assert.equal(label, "Daily totals");
      assert.equal(view?.next, "Count is 97");
      assert.doesNotMatch(
        JSON.stringify(view),
        /handoff:|receipt|checkpoint|taskId/,
      );
      return { ...note };
    },
    confirm(label, update) {
      assert.equal(label, "Daily totals");
      assert.deepEqual(update, note);
      assert.ok(Object.isFrozen(update));
      assert.deepEqual(p.snapshot(), original);
      return true;
    },
  });
  assert.deepEqual(result, { saved: true, version: 2 });
  const c = p.open();
  const read = c.session.call("choose_task", {
    choice: c.list().choices[0].choice,
  });
  assert.ok("handoff" in read && read.handoff);
  assert.equal(read.handoff.done.decision, note.decision);
  assert.equal(read.handoff.done.evidence, note.evidence);
  assert.equal(read.handoff.checked.reported, note.verification);
  assert.equal(read.handoff.blocked.failed, note.failed);
  assert.equal(read.handoff.blocked.question, note.question);
  assert.equal(read.handoff.next, note.next);
  assert.deepEqual(grants(), prior);
  assert.equal(p.snapshot().length, 1);
});

test("Off, cancel, local preview and rejected saves change no task", (t) => {
  const p = setup(t);
  p.seed();
  const old = p.snapshot();
  const run = (changes: Partial<Operator>) =>
    reviewTask(p.home, p.repo, { ...local, ...changes });
  assert.equal(
    run({ open: () => false, pick: () => assert.fail() }),
    undefined,
  );
  assert.equal(run({ pick: () => null, propose: assert.fail }), undefined);
  assert.equal(run({}), undefined);
  assert.equal(
    run({ propose: () => ({ next: "Continue" }), confirm: () => false }),
    undefined,
  );
  for (const extra of [
    { title: "Renamed" },
    { receipt: "sample" },
    { task: "different" },
    { next: "password text" },
  ])
    assert.throws(() => run({ propose: () => ({ next: "Test", ...extra }) }));
  assert.throws(() => run({ pick: () => 2 }));
  assert.deepEqual(p.snapshot(), old);
  assert.equal(
    p.store(
      (s) =>
        s.db
          .prepare(
            "SELECT count(*) n FROM sessions WHERE id GLOB 'live-*' AND agent='manual' AND active=1",
          )
          .get()?.n,
    ),
    0,
  );
});

test("a sole existing task does not receive unrelated work", (t) => {
  const p = setup(t);
  p.seed();
  const before = p.snapshot();
  const create = () =>
    reviewTask(p.home, p.repo, {
      ...local,
      pick: () => "new",
      propose(label, note) {
        assert.equal(label, null);
        assert.equal(note, null);
        assert.deepEqual(p.snapshot(), before);
        return { title: "Daily calendar", next: "Design the view" };
      },
      confirm: (label) => label === "Daily calendar",
    });
  assert.deepEqual(create(), { saved: true, version: 1 });
  const after = p.snapshot();
  assert.equal(after.length, 2);
  assert.deepEqual(after[1], before[0]);
  assert.notEqual(after[0].task, before[0].task);
  const c = p.open();
  const selected = c.list().choices.find((x) => x.title === "Daily calendar")!;
  assert.equal(c.choose(selected.choice).handoff?.next, "Design the view");
});
