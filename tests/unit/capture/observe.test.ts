import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { disable, configure } from "../../../server/projects/configure.ts";
import { bind } from "../../../server/sessions/bind.ts";
import { hook } from "../../../server/agents/hook.ts";
import { history } from "../../../server/retrieval/history.ts";
test("filter before storage, deduplicate, expire the index, preserve decisions and revoke sessions", (t) => {
  const { repo, home, key, run } = fixture(t, false);
  const prompt = {
    session_id: "first",
    cwd: repo.root,
    prompt: "fix mobile violetcanary",
    hook_event_name: "UserPromptSubmit",
    turn_id: "one",
  };
  const send = (p: object = {}) =>
    hook(home, repo.root, key, "claude", { ...prompt, ...p });
  send();
  assert.deepEqual(run("history"), []);
  configure(home, repo, true);
  send({ agent_id: "worker" });
  send({ session_id: "wrong" });
  send({ prompt: "fix .env" });
  send({ prompt: "password=example" });
  send({ source: ["interactive"], event_id: "malformed-source" });
  send({
    hook_event_name: ["UserPromptSubmit"],
    event_id: "malformed-event",
  });
  send({ prompt: "fix\npassword=x", event_id: "credential" });
  send({ prompt: "fix\uFEFF\nmobile", event_id: "format-character" });
  send({ prompt: "fix\n" + "\t".repeat(16000), event_id: "oversized" });
  assert.deepEqual(run("history"), []);
  const multiline = {
    source: "interactive",
    prompt: "fix mobile\nrun tests",
    event_id: "multiline",
  };
  send(multiline);
  send({ ...multiline, prompt: "search database" });
  const entries = run("history") as { details: { summary: string } }[];
  assert.deepEqual(
    entries.map(({ details }) => details),
    [{ summary: "fix mobile run tests" }],
  );
  send();
  send();
  assert.equal((run("history") as unknown[]).length, 2);
  send({
    hook_event_name: "PostToolUse",
    tool_name: "Read",
    tool_input: "violetcanary",
    tool_response: "sensitive",
  });
  assert.doesNotMatch(JSON.stringify(run("history")), /violetcanary|sensitive/);
  assert.throws(() => run("checkpoint", { next: "read .env" }));
  assert.throws(() =>
    access(home, repo.project, (s) =>
      bind(s, repo, "task", "codex", "review", "automated"),
    ),
  );
  run("checkpoint", { next: "retain" });
  access(
    home,
    repo.project,
    (s) => {
      const scope = { tree: repo.tree, task: "mobile" };
      assert.deepEqual(history(s, scope, repo.revision, "mobile"), []);
      assert.equal(history(s, scope, repo.revision).length, 1);
      disable(s);
    },
    false,
    Date.now() + 31 * 86400000,
  );
  assert.throws(() => run("history"));
  configure(home, repo, true);
  assert.throws(() => run("history"));
});
test("interactive native events remain isolated for each adapter", (t) => {
  const { home, start, repo, run } = fixture(t);
  for (const agent of ["codex", "cursor", "grok", "grok-build"]) {
    const key = start(agent, agent, "demo");
    hook(home, repo.root, key, agent, {
      session_id: "demo",
      conversation_id: "demo",
      cwd: repo.root,
      workspace_roots: [repo.root],
      hook_event_name: ["cursor", "grok-build"].includes(agent)
        ? "beforeSubmitPrompt"
        : "UserPromptSubmit",
      prompt: "test database",
    });
    assert.match(JSON.stringify(run("history", {}, key)), /test database/);
  }
});
