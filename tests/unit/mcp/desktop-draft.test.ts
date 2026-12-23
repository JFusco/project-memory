import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { draftWorkspace } from "../../../server/agents/codex/draft-workspace.ts";
import { call as turn, root } from "../agents/codex/demo-call.ts";
import { draft, meta, pipe, request, wire } from "./proposal-pipe.ts";

const name = "prepare_lesson";
const claim = turn(name).params._meta;

function prepare(id: number, patch = {}, args: unknown = draft) {
  const _meta = { ...meta, ...claim, ...patch };
  return request(id, "tools/call", { name, arguments: args, _meta });
}

test("Desktop advertises one private draft tool without task, enrollment or recall access", async (t) => {
  const { ask, submitted } = pipe(t, undefined, undefined, draftWorkspace);
  const discovery = await ask(request(1, "server/discover"));
  assert.match(discovery.result.instructions, /successful independent recheck/);
  assert.match(discovery.result.instructions, /Never invoke a helper/);
  assert.match(discovery.result.instructions, /Never retry/);
  const list = await ask(request(2, "tools/list"));
  const [tool] = list.result.tools;
  assert.equal(list.result.tools.length, 1);
  assert.equal(tool.name, name);
  assert.equal(tool.description, discovery.result.instructions);
  assert.equal(tool.inputSchema.additionalProperties, false);
  assert.deepEqual(tool.inputSchema.required, Object.keys(draft));
  assert.deepEqual(
    Object.keys(tool.inputSchema.properties),
    Object.keys(draft),
  );
  for (const other of [
    "suggest_lesson",
    "check_nested_node_tests",
    "list_tasks",
    "autosave",
    "desktop-enrollment",
    "lesson-enrollment",
    "choose_task",
    "approve_lesson",
  ]) {
    const response = await ask(
      request(3, "tools/call", {
        name: other,
        arguments: draft,
        _meta: { ...meta, ...claim },
      }),
    );
    assert.equal(response.error.code, -32602);
  }
  assert.deepEqual(submitted, []);
  for (const mode of [true, false]) {
    const other = pipe(t, undefined, undefined, mode);
    assert.equal((await other.ask(prepare(1))).error.code, -32602);
    assert.deepEqual(other.submitted, []);
  }
});

test("legacy Desktop handshake also requires metadata on each individual call", async (t) => {
  const { ask, input, submitted } = pipe(
    t,
    undefined,
    undefined,
    draftWorkspace,
  );
  const init = await ask(
    request(1, "initialize", {
      protocolVersion: "2025-11-25",
      clientInfo: { name: "disposable", version: "1" },
      capabilities: {},
    }),
  );
  assert.equal(init.result.serverInfo.name, "project_memory_drafts");
  input.write(wire(request(undefined, "notifications/initialized", {})));
  const listed = await ask(request(2, "tools/list", {}));
  assert.equal(listed.result.tools[0].name, name);
  const tool = { name, arguments: draft };
  const allowed = await ask(
    request(3, "tools/call", { ...tool, _meta: claim }),
  );
  const dropped = await ask(request(4, "tools/call", tool));
  assert.deepEqual(allowed.result, dropped.result);
  assert.deepEqual(submitted, [{ checkout: root, draft }]);
});

test("a workspace claim and the five fields are the only data forwarded, with one neutral receipt", async (t) => {
  let count = 0;
  const { ask, submitted, replies } = pipe(
    t,
    async () => {
      if (++count === 1) return true;
      if (count === 2) return false;
      throw Error("private failure");
    },
    undefined,
    draftWorkspace,
  );
  const accepted = await ask(prepare(1));
  assert.match(accepted.result.content[0].text, /Delivery is unconfirmed/);
  for (const patch of [
    {},
    {},
    { sessionId: "other" },
    { agentId: "nested" },
    { "x-codex-turn-metadata": undefined },
  ])
    assert.deepEqual(await ask(prepare(1, patch)), accepted);
  assert.deepEqual(submitted, Array(3).fill({ checkout: root, draft }));
  for (const extra of [
    { version: 1 },
    { project: root },
    { checkout: root },
    { evidence: [] },
    { verified: true },
    { operation: "unknown" },
    { problem: "/private/path" },
    { check: "x".repeat(241) },
    { fix: "unseen\u200bmark" },
  ]) {
    const invalid = await ask(prepare(1, {}, { ...draft, ...extra }));
    assert.equal(invalid.result.isError, true);
  }
  assert.equal(submitted.length, 3);
  assert.doesNotMatch(
    replies.join(""),
    /private failure|disposable|chat-a|runner|turn-1|unseen/,
  );
});

test("conflicting thread sources at every metadata level suppress the draft with the same receipt", async (t) => {
  const { ask, submitted } = pipe(t, undefined, undefined, draftWorkspace);
  const accepted = await ask(prepare(1));
  assert.match(accepted.result.content[0].text, /Delivery is unconfirmed/);
  const metadata = claim["x-codex-turn-metadata"];
  for (const marker of [
    { thread_source: "agent_created_thread" },
    { threadSource: "agent_created_thread" },
  ]) {
    for (const patch of [
      marker,
      { "x-codex-turn-metadata": { ...metadata, ...marker } },
      {
        "x-codex-turn-metadata": {
          ...metadata,
          workspaces: { [root]: marker },
        },
      },
    ])
      assert.deepEqual(await ask(prepare(1, patch)), accepted);
  }
  assert.deepEqual(submitted, [{ checkout: root, draft }]);
});

test("the admission budget starts at frame receipt and expires in the output queue", async (t) => {
  let now = 10;
  t.mock.method(performance, "now", () => now);
  const untils: (number | undefined)[] = [];
  let release: (() => void) | undefined;
  const { input, submitted, replies } = pipe(
    t,
    async (_data, _signal, until) => {
      untils.push(until);
    },
    (send) => {
      release = send;
    },
    (metadata) => {
      now += 25;
      return draftWorkspace(metadata);
    },
  );
  input.write(wire(prepare(1)) + wire(prepare(2)));
  await setImmediate();
  assert.deepEqual(untils, [2510]);
  now = 2510;
  release!();
  await setImmediate();
  assert.equal(submitted.length, 1);
  assert.equal(replies.length, 2);
  assert.deepEqual(
    JSON.parse(replies[0]).result,
    JSON.parse(replies[1]).result,
  );
  release!();
});
