import assert from "node:assert/strict";
import test from "node:test";
import { observer } from "./reminder-fixture.ts";
import { configure } from "../../../../server/projects/configure.ts";

test("only a recorded Desktop patch after a prompt can add one fixed sentence per turn", async (t) => {
  const { edit, send, start, payload, count } = observer(t);
  const patch = (id: string) => ({ ...edit, tool_use_id: id });
  assert.equal(await send(patch("before")), undefined);
  await start();
  assert.equal(await send(patch("terminal"), "terminal"), undefined);
  const results = await Promise.all(
    ["a", "b"].map((id) =>
      send({
        ...patch(id),
        tool_input: { command: "canary" },
        tool_response: "canary",
      }),
    ),
  );
  const messages = results.filter(Boolean);
  assert.equal(messages.length, 1);
  const [
    {
      hookSpecificOutput: { additionalContext: text },
    },
  ] = messages;
  assert.deepEqual(messages, [
    {
      hookSpecificOutput: {
        hookEventName: "PostToolUse",
        additionalContext: text,
      },
    },
  ]);
  assert.match(text, /project_memory_drafts\.prepare_lesson/);
  assert.match(text, /passing a relevant behavioral check/);
  assert.doesNotMatch(text, /canary|sample-turn|sample-chat/);
  assert.equal(await send(patch("a")), undefined);
  assert.equal(await send(patch("third")), undefined);
  assert.equal(count(), 4);
  await send({ ...payload, hook_event_name: "Stop" });
  assert.equal(await send({ ...patch("late"), turn_id: "next" }), undefined);
  await start("next");
  assert.deepEqual(
    await send({ ...patch("next-edit"), turn_id: "next" }),
    messages[0],
  );
});

test("missing and ambiguous roots preserve the applicable activity rules", async (t) => {
  const { send, start, edit, home, count, config, init } = observer(t);
  const other = init("other");
  const unmarked = config(home, "codex");
  await start();
  const plain = { ...edit, workspace_roots: undefined };
  assert.equal(
    await send({ ...plain, tool_use_id: "regular" }, "desktop", unmarked, home),
    undefined,
  );
  assert.equal(await send({ ...plain, tool_use_id: "absent" }), undefined);
  assert.equal(
    await send({ ...edit, tool_use_id: "empty", workspace_roots: [] }),
    undefined,
  );
  assert.equal(count(), 3);
  for (const roots of [null, "root", [other.root], [edit.cwd, other.root]])
    assert.equal(
      await send({
        ...edit,
        tool_use_id: JSON.stringify(roots),
        workspace_roots: roots,
      }),
      undefined,
    );
  assert.equal(count(), 3);
  assert.ok(await send({ ...edit, tool_use_id: "matched" }));
});

test("no claim on invalid identities, worker markers, non-edits or mismatched options", async (t) => {
  const { send, start, edit, hooks } = observer(t);
  await start();
  let i = 0;
  for (const patch of [
    { turn_id: undefined },
    { turn_id: " " },
    { turnId: "another" },
    { thread_id: "another" },
    { tool_use_id: undefined },
    { tool_name: "Bash" },
    { agent_id: "worker" },
    { is_reviewer: true },
    { parent_tool_use_id: "parent" },
    { is_automation: true },
    { tool_target_is_remote: true },
    { threadSource: "worker" },
    { turn_trigger: "automation" },
    { session_source: "background" },
  ])
    assert.equal(
      await send({ ...edit, tool_use_id: "patch-" + ++i, ...patch }),
      undefined,
    );
  for (const suffix of ["extra", " another"]) {
    const modified = structuredClone(hooks);
    modified.PostToolUse[0].hooks[0].command += suffix;
    assert.equal(
      await send({ ...edit, tool_use_id: "bad-" + ++i }, "desktop", modified),
      undefined,
    );
  }
  assert.ok(await send({ ...edit, tool_use_id: "qualified" }));
});

test("a saved-task reservation and disabled capture suppress the reminder", async (t) => {
  const f = observer(t);
  await f.start();
  f.startTask("mobile", "codex", f.payload.session_id);
  assert.equal(await f.send({ ...f.edit, tool_use_id: "reserved" }), undefined);
  configure(f.home, f.repo, false);
  assert.equal(await f.send({ ...f.edit, tool_use_id: "disabled" }), undefined);
  assert.equal(f.count(), 0);
});
