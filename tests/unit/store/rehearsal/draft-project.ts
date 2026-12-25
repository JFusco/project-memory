import assert from "node:assert/strict";
import type { TestContext } from "node:test";
import { localReview } from "../../../../server/sessions/local-review.ts";
import { setup } from "../../sessions/chat.ts";

export function draftProject(t: TestContext) {
  const { home, repo, open, run } = setup(t);
  run("close");
  const approved = "Compare the approved totals";
  const pending = "Review the next batch";
  const progress = "Check the remaining rows";
  const author = open("claude");
  const first = author.choose(author.list().start);
  assert.ok(author.save(first.receipt, approved, "Daily totals").saved);
  const task = author.session.task;
  assert.ok(task);
  author.close();

  const review = localReview(home, repo, Date.now);
  try {
    const selected = review.select(0);
    assert.equal(selected.task, task);
    const write = selected.progress(() => true);
    assert.ok(write({ next: progress }, () => true));
  } finally {
    review.close();
  }

  const writer = open("codex");
  const current = writer.choose(writer.list().choices[0].choice);
  assert.equal(current.handoff?.next, approved);
  assert.ok(writer.save(current.receipt, pending).reviewRequired);
  writer.close();
  return { home, repo, task, approved, pending, progress };
}
