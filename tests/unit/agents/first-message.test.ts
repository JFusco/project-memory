import assert from "node:assert/strict";
import { test } from "node:test";
import { StatementSync } from "node:sqlite";
import { respond } from "../../../server/mcp/serve.ts";
import { chatTools } from "../../../server/mcp/tools.ts";
import { setup } from "../sessions/chat.ts";

test("startup is idle and a simulated read-only turn never saves or claims", (t) => {
  const { seed, open, snapshot, store } = setup(t);
  seed("Daily totals", "Combined both batches");
  const prior = snapshot();
  const count = () =>
    store((s) => s.db.prepare("SELECT count(*) n FROM records").get()?.n);
  const before = count();
  const reads = t.mock.method(StatementSync.prototype, "all");
  const bodies = () =>
    reads.mock.calls.flatMap((call) =>
      (call.result ?? []).filter((row) => Object.hasOwn(row, "content")),
    );
  const { session } = open();
  const dispatch = t.mock.fn(session.call);
  const send = (method: string, params: Record<string, unknown> = {}) =>
    respond({ method, id: 1, params }, dispatch, chatTools);
  const init = send("initialize", { protocolVersion: "2025-11-25" });
  assert.ok(init && "result" in init);
  assert.deepEqual(init.result, {
    instructions:
      "Project Memory is enabled for this chat. Follow the Project Memory rule from AGENTS.md. At the first substantive request call list_tasks before answering, including for new work. Do not call it at startup or for greetings.",
    protocolVersion: "2025-11-25",
    serverInfo: { name: "project-memory", version: "0.1.0" },
    capabilities: { tools: {} },
  });
  const tools = send("tools/list");
  assert.ok(tools && "result" in tools && "tools" in tools.result);
  assert.equal(dispatch.mock.calls.length, 0);
  assert.equal(session.task, null);
  assert.equal(bodies().length, 0);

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
  // Simulate an explicit continuation. No installed host or model is involved.
  const offer = call("list_tasks");
  assert.ok(offer.complete);
  assert.equal(offer.choices.length, 1);
  assert.equal(bodies().length, 0);
  const note = call("choose_task", { choice: offer.choices[0].choice });
  assert.equal(note.handoff.next, "Combined both batches");
  assert.deepEqual(
    bodies().map((row) => row.id),
    [prior[0].checkpoint],
  );
  assert.deepEqual(snapshot(), prior);
  assert.equal(count(), before);
  assert.equal(prior[0].claimed, null);
});
