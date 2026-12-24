import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "./chat.ts";
import { localReview } from "../../../server/sessions/local-review.ts";
import { proposal } from "../../../server/sessions/proposal.ts";

test("a current receipt cannot replace a task without local review", (t) => {
  const { open, home, repo, snapshot } = setup(t);
  const writer = open("claude");
  const initial = {
    decision: "Use one writer",
    evidence: "Concurrent edits lost updates",
    failed: "Parallel edits",
    question: "Who owns the change?",
    verification: "Reproduced with two writers",
    next: "Check ownership",
  };
  writer.session.call("autosave", {
    receipt: writer.choose(writer.list().start).receipt,
    title: "Shared edits",
    ...initial,
  });
  const reader = open();
  const selected = reader.choose(reader.list().choices[0].choice);
  const before = snapshot();
  let receipt = selected.receipt;
  for (const note of [
    { next: "Continue" },
    { ...initial, decision: "Allow concurrent edits" },
  ]) {
    const result = reader.session.call("autosave", { receipt, ...note }) as {
      saved: boolean;
      reviewRequired: boolean;
      receipt: string;
      version: number;
    };
    assert.equal(result.saved, false);
    assert.equal(result.reviewRequired, true);
    assert.equal(result.version, 1);
    assert.deepEqual(snapshot(), before);
    assert.throws(() => reader.save(receipt, "Replay"));
    receipt = result.receipt;
  }
  const review = localReview(home, repo, Date.now);
  const task = review.select(0);
  assert.equal(task.result.handoff?.done.decision, initial.decision);
  assert.equal(task.result.handoff?.done.evidence, initial.evidence);
  assert.equal(task.result.handoff?.next, initial.next);
  task.save(proposal(task.label, { next: "Retire the old rule" }), () => true);
  const fresh = open();
  const resumed = fresh.choose(fresh.list().choices[0].choice);
  assert.equal(resumed.handoff?.next, "Retire the old rule");
  assert.ok(!JSON.stringify(resumed.handoff).includes(initial.decision));
  assert.equal(resumed.version, 2);
  assert.throws(() => reader.save(receipt, "Stale"));
});
