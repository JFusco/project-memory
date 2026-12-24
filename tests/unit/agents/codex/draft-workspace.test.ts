import assert from "node:assert/strict";
import { test } from "node:test";
import { draftWorkspace } from "../../../../server/agents/codex/draft-workspace.ts";
import { call, root } from "./demo-call.ts";

function metadata(patch = {}) {
  return call("prepare_lesson", 1, "chat", patch).params._meta;
}

test("one ordinary composer turn supplies only a per-call workspace claim", () => {
  assert.equal(draftWorkspace(metadata({ model: undefined })), root);
  assert.equal(
    draftWorkspace({
      ...metadata({
        turnTrigger: "composer",
        threadSource: "user",
        workspaces: { [root]: { thread_source: "user", threadSource: "user" } },
      }),
      turn_trigger: "composer",
      turnTrigger: "composer",
      thread_source: "user",
      threadSource: "user",
    }),
    root,
  );
  assert.equal(
    draftWorkspace(
      metadata({ workspaces: { "/new checkout": { head: "ignored" } } }),
    ),
    "/new checkout",
  );
  for (const workspaces of [
    undefined,
    [],
    {},
    { [root]: [] },
    { [root]: null },
    { [root]: {}, "/another": {} },
    { relative: {} },
    { "/a/../b": {} },
    { "/a/": {} },
    { "/a\u0000b": {} },
    { "/\ud800": {} },
  ])
    assert.equal(draftWorkspace(metadata({ workspaces })), undefined);
});

test("the Codex client label belongs only to the Desktop turn", () => {
  const desktop = { source: "codex" };
  for (const source of ["codex", "interactive", "startup", "resume"])
    assert.equal(draftWorkspace(metadata({ source })), root);

  for (const source of ["Codex", "codex ", "automation", "unknown", null, 1])
    assert.equal(draftWorkspace(metadata({ source })), undefined);
  assert.equal(draftWorkspace({ ...metadata(desktop), ...desktop }), undefined);
  assert.equal(
    draftWorkspace(metadata({ ...desktop, workspaces: { [root]: desktop } })),
    undefined,
  );
  for (const conflict of [
    { turnTrigger: "automation" },
    { threadSource: "agent_created_thread" },
    { session_source: "background" },
    { sessionSource: "worker" },
    { mode: "review" },
    { is_reviewer: true },
    { interactive: false },
    { parent_thread_id: "other" },
    { "x-codex-agent-id": "worker" },
    { workspaces: { [root]: {}, "/other": {} } },
  ])
    assert.equal(
      draftWorkspace(metadata({ ...desktop, ...conflict })),
      undefined,
    );
});

test("require consistent turn labels and reject delegated or background work", () => {
  for (const patch of [
    { session_id: "other" },
    { thread_id: "other" },
    { turn_id: "" },
    { turn_id: 1 },
    { turn_id: " padded " },
    { turn_id: "x".repeat(129) },
    { client_type: "cli" },
    { workspace_kind: "projectless" },
    { thread_source: "agent_created_thread" },
    { turn_trigger: "automation" },
  ])
    assert.equal(draftWorkspace(metadata(patch)), undefined);
  for (const value of [
    null,
    [],
    {},
    { ...metadata(), sessionId: "other" },
    { ...metadata(), threadId: undefined },
    call("prepare_lesson", 1, "").params._meta,
    call("prepare_lesson", 1, "invalid ").params._meta,
  ])
    assert.equal(draftWorkspace(value), undefined);

  for (const marker of [
    { parent_thread_id: "other" },
    { parentThreadId: "other" },
    { "x-codex-parent-thread-id": "other" },
    { codex_subagent: true },
    { agent_id: "reviewer" },
    { agentId: "nested" },
    { subagentId: "worker" },
    { subagent_id: "other" },
    { is_background: true },
    { isBackgroundAgent: true },
    { background: true },
    { automation_id: "monitor" },
    { workerId: "agent" },
    { session_source: { toString: false } },
    { mode: "automation" },
    { source: "background" },
    { interactive: false },
    { isInteractive: false },
    { sessionSource: "background" },
    { turn_trigger: "automation" },
    { turnTrigger: "automation" },
    { thread_source: "agent_created_thread" },
    { threadSource: "agent_created_thread" },
  ]) {
    assert.equal(draftWorkspace(metadata(marker)), undefined);
    assert.equal(draftWorkspace({ ...metadata(), ...marker }), undefined);
    assert.equal(
      draftWorkspace(metadata({ workspaces: { [root]: marker } })),
      undefined,
    );
  }
});
