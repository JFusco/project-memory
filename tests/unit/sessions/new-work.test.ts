import { test } from "node:test";
import assert from "node:assert/strict";
import { StatementSync } from "node:sqlite";
import { respond } from "../../../server/mcp/serve.ts";
import { chatTools } from "../../../server/mcp/tools.ts";
import { setup } from "./chat.ts";

test("unrelated titles still start fresh and a decision is the first update", (t) => {
  const { open, seed, snapshot } = setup(t);
  seed("Daily totals", "Count is 97");
  seed("API timeout", "Retry after the second failure");
  const before = snapshot();
  const queries = t.mock.method(StatementSync.prototype, "all");
  const reads = () =>
    queries.mock.calls.flatMap((call) =>
      (call.result ?? []).filter((row) => Object.hasOwn(row, "content")),
    );
  const { session } = open();
  const dispatch = t.mock.fn(session.call);
  const send = (method: string, params: Record<string, unknown> = {}) =>
    respond({ method, id: 1, params }, dispatch, chatTools);
  const call = (name: string, args: Record<string, string> = {}) => {
    const response = send("tools/call", { name, arguments: args });
    assert.ok(
      response &&
        "result" in response &&
        "content" in response.result &&
        response.result.content,
    );
    return JSON.parse(response.result.content[0].text);
  };

  // Startup and the catalog are static: no dispatch, task or note.
  const listed = send("tools/list");
  assert.ok(listed && "result" in listed && "tools" in listed.result);
  assert.deepEqual(listed.result.tools, chatTools);
  assert.equal(dispatch.mock.calls.length, 0);

  // Synthetic “Design a daily calendar view”: unrelated to both titles.
  const offer = call("list_tasks");
  assert.deepEqual(
    offer.choices.map((c: { title: string }) => c.title).sort(),
    ["API timeout", "Daily totals"],
  );
  assert.equal(reads().length, 0);
  const fresh = call("choose_task", { choice: offer.start });
  assert.equal(fresh.handoff, null);
  assert.equal(session.task, null);
  assert.equal(reads().length, 0);
  assert.deepEqual(snapshot(), before);

  const calls = dispatch.mock.calls.length;

  // The first substantive decision commits without any save reminder.
  const saved = call("autosave", {
    receipt: fresh.receipt,
    title: "Daily calendar",
    decision: "Use a weekly grid",
    next: "Draw the weekly grid",
  });
  assert.equal(dispatch.mock.calls.length, calls + 1);
  assert.equal(saved.version, 1);
  assert.notEqual(session.task, null);
  assert.ok(before.every((row) => row.task !== session.task));
  assert.equal(reads().length, 0);
  const after = snapshot();
  assert.equal(after.length, 3);
  for (const row of before)
    assert.deepEqual(
      after.find((item) => item.task === row.task),
      row,
    );

  // The single-use receipt cannot be replayed, and a title is first-save only.
  for (const args of [
    { receipt: fresh.receipt, next: "Replay" },
    { receipt: saved.receipt, title: "Rename", next: "Again" },
  ]) {
    const response = send("tools/call", { name: "autosave", arguments: args });
    assert.ok(response && "error" in response);
    assert.equal(response.error.code, -32602);
    assert.deepEqual(snapshot(), after);
  }
  assert.equal(reads().length, 0);
  const update = call("autosave", {
    receipt: saved.receipt,
    next: "Review the grid",
  });
  assert.equal(update.version, 1);
  assert.equal(update.reviewRequired, true);
  assert.deepEqual(snapshot(), after);

  // Verify that a deliberate resume actually registers a note read.
  const resume = open();
  const choice = resume
    .list()
    .choices.find((item) => item.title === "Daily totals")!;
  const prior = reads().length;
  assert.equal(resume.choose(choice.choice).handoff?.next, "Count is 97");
  assert.equal(reads().length, prior + 1);
});
