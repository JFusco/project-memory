import assert from "node:assert/strict";
import { test } from "node:test";
import {
  dynamicTools,
  registration,
} from "../../../../server/agents/codex/dynamic-tools.ts";

const params = {
  threadId: "chat",
  turnId: "turn",
  callId: "one",
  namespace: null,
  tool: "list_tasks",
  arguments: {},
};
const frame = (patch = {}, id: unknown = 1) =>
  JSON.stringify({
    id,
    method: "item/tool/call",
    params: { ...params, ...patch },
  });
const ok = () => ({
  id: 1,
  result: { content: [{ type: "text", text: "{}" }] },
});

test("prepare a detached catalog and pass through a single authorized reply", () => {
  const definitions = registration();
  Object.assign(definitions.dynamicTools[0].inputSchema, {
    required: ["mutated"],
  });
  assert.deepEqual(registration().dynamicTools[0].inputSchema.required, []);
  assert.equal(registration().dynamicTools.length, 6);
  const route = dynamicTools();
  const reply = route(frame(), "chat", "turn", (message) => {
    assert.deepEqual(message, {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name: "list_tasks", arguments: {} },
    });
    return ok();
  });
  assert.deepEqual(reply, {
    id: 1,
    result: {
      success: true,
      contentItems: [{ type: "inputText", text: "{}" }],
    },
  });
});

test("request and call identifiers each authorize at most one dispatch", () => {
  const route = dynamicTools();
  route(frame(), "chat", "turn", ok);
  let calls = 0;
  for (const line of [frame({ callId: "two" }), frame({}, 2)])
    assert.throws(() => route(line, "chat", "turn", () => calls++));
  assert.equal(calls, 0);
});

test("reject unknown scope, operation, id, malformed and oversized input before sending", () => {
  let calls = 0;
  for (const line of [
    "{",
    frame({}, null),
    frame({}, {}),
    frame({ callId: "" }),
    frame({ threadId: "worker" }),
    frame({ turnId: "stale" }),
    frame({ namespace: "other" }),
    frame({ tool: "history" }),
    frame({ arguments: [] }),
    frame({ arguments: { data: "a".repeat(17000) } }),
  ])
    assert.throws(() => dynamicTools()(line, "chat", "turn", () => calls++));
  assert.equal(calls, 0);
});

test("do not echo input or diagnostics on an MCP failure", () => {
  for (const bad of [
    undefined,
    { ...ok(), id: 2 },
    { id: 1, error: { message: "hidden" } },
    { id: 1, result: { content: [] } },
    {
      id: 1,
      result: { isError: true, content: [{ type: "text", text: "hidden" }] },
    },
  ]) {
    const out = dynamicTools()(frame(), "chat", "turn", () => bad);
    assert.deepEqual(out, {
      id: 1,
      result: { success: false, contentItems: [] },
    });
  }
});

test("oversize arguments fail without dispatch and spend both IDs", () => {
  const route = dynamicTools();
  const tooLarge = frame({ arguments: { data: "é".repeat(4100) } }, 0);
  const result = route(tooLarge, "chat", "turn", () => assert.fail());
  assert.equal(result.result.success, false);
  assert.throws(
    () => route(frame({ callId: "two" }, 0), "chat", "turn", ok),
    /Unexpected tool call/,
  );
  assert.throws(
    () => route(frame({}, 1), "chat", "turn", ok),
    /Unexpected tool call/,
  );
  assert.ok(
    route(frame({ callId: "two" }, 1), "chat", "turn", ok).result.success,
  );
});
