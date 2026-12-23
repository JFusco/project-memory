import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { call, draft, pipe, wire } from "./proposal-pipe.ts";

test("the 8192-byte boundary includes escaped prose and split UTF-8, followed by another frame", async (t) => {
  const { input, submitted, replies } = pipe(t);
  const card = { ...draft, problem: '“fix” and "fix": { repeated } 🌱' };
  const data = Buffer.from(wire(call(1, card)).slice(0, -1));
  const split = data.indexOf("🌱") + 1;
  input.write(data.subarray(0, split));
  input.write(data.subarray(split));
  input.write(Buffer.alloc(8192 - data.length, 32));
  assert.equal(submitted.length, 0);
  input.write("\n" + wire(call(2)));
  await setImmediate();
  assert.deepEqual(submitted, [
    { ...card, version: 1 },
    { ...draft, version: 1 },
  ]);
  assert.equal(replies.length, 2);
});

test("invalid UTF-8, nested escaped duplicates and deep frames never reach submission", async (t) => {
  const { input, submitted, replies, ask } = pipe(t);
  const valid = wire(call(5));
  const split = valid.indexOf("runner");
  input.write(
    Buffer.concat([
      Buffer.from(valid.slice(0, split)),
      Buffer.from([0xc3]),
      Buffer.from(valid.slice(split)),
    ]),
  );
  for (const bad of [
    valid.replace('"id":5', '"id":8, "id":5'),
    valid.replace('"method":', '"metho\\u0064" \t : "secret", "method":'),
    valid.replace('"fix":', '"\\u0066ix":"secret","fix":'),
    valid.replace('"arguments":', '"arguments":{}, "arguments":'),
    valid.replace(
      '"_meta":{',
      '"_meta":{"custom":[{"hidden":0,"hidde\\u006e":1}],',
    ),
    valid.replace(
      '"_meta":{',
      '"_meta":{"nest":' + "[".repeat(30) + "0" + "]".repeat(30) + ",",
    ),
    '{"broken":\n',
  ])
    input.write(bad);
  await setImmediate();
  assert.equal(replies.length, 8);
  for (const line of replies)
    assert.deepEqual(JSON.parse(line), {
      jsonrpc: "2.0",
      id: null,
      error: { code: -32700, message: "Parse error" },
    });
  assert.equal(submitted.length, 0);
  assert.ok((await ask(call(5))).result);
  assert.equal(submitted.length, 1);
});

test("oversized input closes before a newline or another call can arrive", async (t) => {
  const { input, finished, replies, submitted } = pipe(t);
  input.write(" ".repeat(8192));
  assert.equal(input.destroyed, false);
  input.write(" " + wire(call(1)));
  await finished;
  assert.equal(input.destroyed, true);
  assert.equal(submitted.length, 0);
  assert.equal(replies.length, 0);
});

test("a complete JSON object without the line delimiter never runs on shutdown", async (t) => {
  const { input, finished, submitted, replies } = pipe(t);
  input.end(JSON.stringify(call("unfinished")));
  await finished;
  assert.equal(submitted.length, 0);
  assert.equal(replies.length, 0);
});
