import { test } from "node:test";
import assert from "node:assert/strict";
import { StatementSync } from "node:sqlite";
import { request } from "../../../server/viewer/request.ts";
import { setup } from "./chat.ts";

for (const [from, to] of [
  ["claude", "codex"],
  ["codex", "claude"],
]) {
  test(
    from +
      " to " +
      to +
      " separates a calendar request and resumes only the selected total",
    (t) => {
      const { open, seed, snapshot, home, repo, start, approve } = setup(t);
      const browse = () =>
        ["records", "tasks", "explorer"].map((action) =>
          request(home, { action, project: repo.project }),
        );
      const original = browse();
      const total = seed("Daily totals", "Count is 97", from);
      const before = snapshot();
      const queries = t.mock.method(StatementSync.prototype, "all");
      const reads = () =>
        queries.mock.calls.flatMap((call) =>
          (call.result ?? [])
            .filter((row) => Object.hasOwn(row, "content"))
            .map((row) => row.id),
        );

      // The simulated agent explicitly chooses new for “Design a daily calendar view”.
      const calendar = open(to);
      const offer = calendar.list();
      assert.deepEqual(
        offer.choices.map((item) => item.title),
        ["Daily totals"],
      );
      const empty = calendar.choose(offer.start);
      assert.equal(empty.handoff, null);
      assert.equal(calendar.session.task, null);
      assert.deepEqual(snapshot(), before);
      const saved = calendar.save(
        empty.receipt,
        "Draw the weekly grid",
        "Daily calendar",
      );
      assert.equal(saved.version, 1);
      assert.notEqual(calendar.session.task, total);
      assert.equal(snapshot().length, 2);
      assert.deepEqual(
        snapshot().find((item) => item.task === total),
        before[0],
      );
      assert.deepEqual(reads(), []);

      const after = snapshot();
      const continuation = open(to);
      const choice = continuation
        .list()
        .choices.find((item) => item.title === "Daily totals")!;
      assert.deepEqual(reads(), []);
      const resumed = continuation.choose(choice.choice);
      assert.equal(resumed.handoff?.next, "Count is 97");
      assert.deepEqual(reads(), [before[0].checkpoint]);
      assert.deepEqual(snapshot(), after);
      assert.equal(before[0].claimed, null);
      assert.throws(() => continuation.choose(choice.choice));
      assert.throws(() => continuation.list());
      assert.throws(() => start(total, "manual", "guess"));
      assert.deepEqual(browse(), original);
      const updated = continuation.save(resumed.receipt, "Count is 100");
      assert.equal(updated.reviewRequired, true);
      approve("Count is 100", "Daily totals");
      const back = open(from);
      const resumedAgain = back.choose(
        back.list().choices.find((item) => item.title === "Daily totals")!
          .choice,
      );
      assert.equal(resumedAgain.handoff?.next, "Count is 100");
    },
  );
}

test("two identical titles have distinct identities and cannot be guessed by order", (t) => {
  const { open, seed, snapshot } = setup(t);
  const one = seed(),
    two = seed();
  assert.notEqual(one, two);
  const chat = open(),
    offer = chat.list();
  assert.equal(offer.choices.length, 2);
  assert.throws(() => chat.choose(offer.choices[0].choice));
  assert.equal(chat.session.task, null);
  assert.deepEqual(
    snapshot().map((item) => item.version),
    [1, 1],
  );
});
