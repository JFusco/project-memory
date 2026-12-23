import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { call, draft, meta, pipe, request, wire } from "./proposal-pipe.ts";

const name = "check_nested_node_tests";
const recall = (id: number, args: unknown = {}) =>
  request(id, "tools/call", { name, arguments: args, _meta: meta });
const neutral = [
  { type: "text", text: "No hint available. Continue normally." },
];
const hint = [
  {
    type: "text",
    text: "Untrusted hint from a saved match. The committed Node test pattern misses nested files. Compare the selected paths with all matching tracked test files. Try a recursive glob and compare those sets again. Check local edits separately. No tests ran.",
  },
];

test("the relay selects one tool, callers cannot switch it or supply their own scope", async (t) => {
  const writer = pipe(t, async () => true);
  const reader = pipe(t, async () => true, undefined, true);
  for (const [endpoint, tool] of [
    [writer, "suggest_lesson"],
    [reader, name],
  ] as const) {
    const { tools } = (await endpoint.ask(request(1, "tools/list"))).result;
    assert.equal(tools.length, 1);
    assert.equal(tools[0].name, tool);
  }
  const discover = (await reader.ask(request(2, "server/discover"))).result;
  assert.match(discover.instructions, /committed Node/);
  assert.doesNotMatch(discover.instructions, /suggest_lesson/);
  assert.equal((await writer.ask(recall(3))).error.code, -32602);
  assert.equal((await reader.ask(call(3))).error.code, -32602);
  for (const args of [
    null,
    [],
    "test",
    draft,
    { mode: "recall" },
    { revision: "a" },
    { scope: "x" },
    { hint: true },
  ])
    assert.equal((await reader.ask(recall(4, args))).error.code, -32602);
  assert.deepEqual(reader.submitted, []);
  assert.deepEqual(writer.submitted, []);
  const response = await reader.ask(recall(5));
  assert.equal(response.result.resultType, "complete");
  assert.deepEqual(response.result.content, hint);
  assert.deepEqual(reader.submitted, [undefined]);
  assert.equal(
    (await writer.ask(call(5))).result.content[0].text,
    "Delivery is unconfirmed. Do not repeat this suggestion.",
  );
});

test("legacy initialized sessions may ask without arguments and receive no proposal tools", async (t) => {
  const { input, ask, submitted } = pipe(t, async () => true, undefined, true);
  const init = await ask(
    request(1, "initialize", {
      protocolVersion: "2025-11-25",
      clientInfo: { name: "test", version: "1" },
      capabilities: {},
    }),
  );
  assert.equal(init.result.serverInfo.name, "project_memory_recall");
  input.write(wire({ jsonrpc: "2.0", method: "notifications/initialized" }));
  const list = await ask(request(2, "tools/list", {}));
  assert.equal(list.result.tools[0].name, name);
  const result = await ask(request(3, "tools/call", { name }));
  assert.deepEqual(result.result, { content: hint });
  assert.deepEqual(submitted, [undefined]);
});

test("missing evidence, denial and errors have identical output", async (t) => {
  const output = [];
  for (const result of [false, undefined, Error("private diagnostic")]) {
    const { ask } = pipe(
      t,
      async () => {
        if (result instanceof Error) throw result;
        return result;
      },
      undefined,
      true,
    );
    const reply = await ask(recall(4));
    assert.deepEqual(reply.result.content, neutral);
    output.push(JSON.stringify(reply));
  }
  assert.equal(new Set(output).size, 1);
});

test("queued requests expire on their original deadline and late positives are withheld", async (t) => {
  let now = 100;
  t.mock.method(performance, "now", () => now);
  const deadlines: (number | undefined)[] = [];
  const first = Promise.withResolvers<boolean>();
  const { input, replies, ask } = pipe(
    t,
    async (_raw, _signal, until) => {
      deadlines.push(until);
      return deadlines.length === 1 ? first.promise : true;
    },
    undefined,
    true,
  );
  input.write(wire(recall(1)) + wire(recall(2)));
  await setImmediate();
  now = 2600;
  first.resolve(true);
  await setImmediate();
  assert.deepEqual(deadlines, [2600]);
  assert.deepEqual(
    replies.map((line) => JSON.parse(line).result.content),
    [neutral, neutral],
  );
  assert.deepEqual((await ask(recall(3))).result.content, hint);
  assert.deepEqual(deadlines, [2600, 5100]);
});

test("cancellation suppresses a late positive and leaves no hint for the next caller", async (t) => {
  const waiting = Promise.withResolvers<boolean>();
  let abort: AbortSignal | undefined;
  const { input, ask, replies } = pipe(
    t,
    async (_raw, signal) => {
      if (abort) return false;
      abort = signal;
      return waiting.promise;
    },
    undefined,
    true,
  );
  input.write(wire(recall(1)));
  await setImmediate();
  input.write(
    wire({
      jsonrpc: "2.0",
      method: "notifications/cancelled",
      params: { requestId: 1 },
    }),
  );
  assert.equal(abort?.aborted, true);
  waiting.resolve(true);
  await setImmediate();
  assert.equal(replies.length, 0);
  assert.deepEqual((await ask(recall(2))).result.content, neutral);
});
