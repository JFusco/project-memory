import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import {
  correlate,
  missingEvidence,
} from "../../../../server/agents/codex/correlation.ts";
import { identity } from "../../../../server/projects/identity.ts";

const now = 1_000_000;
const chat = "chat-a";
const turn = "turn-1";

// Disposable checkouts only: no store, history, configuration or listener.
function checkouts(t: TestContext) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "pm-corr-")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args: string[]) =>
    execFileSync(
      "git",
      [
        "-c",
        "user.name=F",
        "-c",
        "user.email=f@example.org",
        "-c",
        "commit.gpgsign=false",
        "-c",
        "core.hooksPath=/dev/null",
        ...args,
      ],
      {
        cwd: root,
        stdio: "ignore",
        env: Object.fromEntries(
          Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")),
        ),
      },
    );
  git("init", "-q", "demo");
  git("-C", "demo", "commit", "--allow-empty", "-qm", "fixture");
  git("-C", "demo", "worktree", "add", "-q", join(root, "linked"));
  git("init", "-q", "other");
  git("-C", "other", "commit", "--allow-empty", "-qm", "fixture");
  const repo = identity(join(root, "demo"));
  return {
    root,
    repo,
    linked: join(root, "linked"),
    other: join(root, "other"),
  };
}

function scenario(t: TestContext) {
  const c = checkouts(t);
  const data = {
    hook_event_name: "UserPromptSubmit",
    session_id: chat,
    turn_id: turn,
    cwd: c.repo.root,
    model: "m",
    prompt: "synthetic prompt",
  };
  const metadata = {
    thread_id: chat,
    session_id: chat,
    client_type: "desktop_app",
    thread_source: "user",
    turn_trigger: "composer",
    workspace_kind: "project",
    model: "m",
    turn_id: turn,
    workspaces: { [c.repo.root]: {} },
  };
  const call = (meta = {}, extra = {}, method = "tools/call") => ({
    method,
    params: {
      name: "list_tasks",
      arguments: { secret: "synthetic argument" },
      _meta: {
        threadId: chat,
        sessionId: chat,
        "x-codex-turn-metadata": { ...metadata, ...meta },
        ...extra,
      },
    },
  });
  const check = (
    hook: Record<string, unknown> | undefined,
    message: Record<string, unknown> = call(),
    seen = now - 1_000,
  ) =>
    correlate(
      c.repo,
      hook && { data: { ...data, ...hook }, seen },
      message,
      now,
    ).correlation;
  return { ...c, data, call, check };
}

test("a matching hook correlates the turn but never authorizes access", (t) => {
  const { repo, data, call } = scenario(t);
  const result = correlate(repo, { data, seen: now }, call(), now);
  assert.deepEqual(result, {
    version: 1,
    correlation: "same-turn",
    authorized: false,
    missing: missingEvidence,
  });
  assert.ok(Object.isFrozen(result) && Object.isFrozen(result.missing));
  assert.deepEqual(missingEvidence, [
    "submission-origin",
    "worker-attribution",
    "hook-provenance",
    "ordinary-client",
  ]);
  const text = JSON.stringify(result);
  for (const raw of ["synthetic prompt", "synthetic argument", chat, turn])
    assert.ok(!text.includes(raw));
});

test("different chats and turns are distinguished", (t) => {
  const { check, call } = scenario(t);
  assert.equal(check({ session_id: "chat-b" }), "different-chat");
  assert.equal(check({}, call({ thread_id: "chat-b" })), "different-chat");
  assert.equal(
    check({}, call({}, { threadId: "chat-b", sessionId: "chat-b" })),
    "different-chat",
  );
  assert.equal(check({ turn_id: "turn-2" }), "different-turn");
  assert.equal(check({}, call({ turn_id: "turn-0" })), "different-turn");
});

test("another checkout of the same or a different project is refused", (t) => {
  const { check, call, linked, other, repo, root } = scenario(t);
  assert.equal(check({ cwd: linked }), "different-checkout");
  assert.equal(check({ cwd: other }), "different-checkout");
  assert.equal(check({ cwd: root }), "different-checkout");
  assert.equal(check({ cwd: undefined }), "different-checkout");
  assert.equal(check({ cwd: join(root, "missing") }), "different-checkout");
  assert.equal(
    check({ workspace_roots: [repo.root, other] }),
    "different-checkout",
  );
  assert.equal(
    check({}, call({ workspaces: { [linked]: {} } })),
    "different-checkout",
  );
  assert.equal(
    check({}, call({ workspaces: { [repo.root]: {}, [other]: {} } })),
    "different-checkout",
  );
});

test("worker and automation markers on either side are refused", (t) => {
  const { check, call } = scenario(t);
  for (const marker of [
    { agent_id: "w" },
    { agent_type: "worker" },
    { automation_id: "a" },
    { mode: "exec" },
    { session_source: "exec" },
  ])
    assert.equal(check(marker), "worker-or-automation");
  for (const meta of [
    { agent_id: "w" },
    { parent_thread_id: chat },
    { thread_source: "agent_created_thread" },
    { turn_trigger: "app_tool_create_thread" },
    { turn_trigger: "automation" },
  ])
    assert.equal(check({}, call(meta)), "worker-or-automation");
  for (const extra of [{ agentId: "w" }, { parentThreadId: chat }])
    assert.equal(check({}, call({}, extra)), "worker-or-automation");
});

test("an unmarked worker reusing the parent identifiers stays ambiguous", (t) => {
  const { repo, data, call } = scenario(t);
  // Codex worker hooks reuse the parent session ID. Without a marker the
  // same identifiers correlate, which is exactly why access stays withheld.
  const worker = correlate(repo, { data, seen: now }, call(), now);
  assert.equal(worker.correlation, "same-turn");
  assert.equal(worker.authorized, false);
  assert.ok(worker.missing.includes("worker-attribution"));
});

test("stale, future and missing hook evidence never correlates", (t) => {
  const { check, repo, call } = scenario(t);
  assert.equal(check({}, call(), now - 60_001), "stale");
  assert.equal(check({}, call(), now + 1), "stale");
  assert.equal(check({}, call(), now - 60_000), "same-turn");
  assert.equal(check(undefined), "missing-hook");
  assert.equal(check({ hook_event_name: "Stop" }), "missing-hook");
  assert.equal(check({ hook_event_name: "PreToolUse" }), "missing-hook");
  assert.equal(correlate(repo, undefined, call(), now).authorized, false);
});

test("malformed identifiers and other requests are unrecognized", (t) => {
  const { check, call } = scenario(t);
  for (const hook of [
    { turn_id: undefined },
    { turn_id: "" },
    { turn_id: "x".repeat(129) },
    { session_id: 1 },
    { model: undefined },
  ])
    assert.equal(check(hook), "unrecognized");
  assert.equal(check({}, call({}, {}, "tools/list")), "unrecognized");
  assert.equal(check({ model: "other" }), "unrecognized");
  assert.equal(check({}, call({ client_type: "cli" })), "unrecognized");
  assert.equal(
    check({}, { method: "tools/call", params: { _meta: {} } }),
    "unrecognized",
  );
  assert.equal(check({}, call(), Number.NaN), "unrecognized");
});

test("the diagnostic writes nothing and leaves only its disposable checkouts", (t) => {
  const { root, check } = scenario(t);
  const list = () => readdirSync(root, { recursive: true }).sort();
  const before = list();
  check({});
  check({ session_id: "chat-b" });
  check(undefined);
  assert.deepEqual(list(), before);
  assert.deepEqual(readdirSync(root).sort(), ["demo", "linked", "other"]);
});
