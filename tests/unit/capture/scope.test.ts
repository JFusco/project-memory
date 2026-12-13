import { test } from "node:test";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { fixture } from "../../fixture.ts";
import { hook } from "../../../server/agents/hook.ts";
import { configure, disable } from "../../../server/projects/configure.ts";
import { access } from "../../../server/store/access.ts";
test("reject conflicting workspace identities and isolate desktop events", (t) => {
  const { repo, start, run, home, init } = fixture(t);
  const other = init("beta");
  for (const agent of ["cursor", "grok-build"]) {
    const key = start(agent, agent, "desktop");
    const send = (cwd: string, workspace_roots: string[]) =>
      hook(home, repo.root, key, agent, {
        workspace_roots,
        cwd,
        conversation_id: "desktop",
        prompt: "verify mobile",
        hook_event_name: "beforeSubmitPrompt",
      });
    send(other.root, [repo.root]);
    send(repo.root, [repo.root, other.root]);
    assert.deepEqual(run("history", {}, key), []);
    send(repo.root, [repo.root]);
    assert.match(JSON.stringify(run("history", {}, key)), /verify mobile/);
  }
});
test("retain only approved metadata for large payloads, one event per tool and fresh keys on rebind", (t) => {
  const { repo, start, run, home, key } = fixture(t);
  const send = (name: string) =>
    execFileSync(
      process.execPath,
      [
        "--disable-warning=ExperimentalWarning",
        resolve("server/cli.ts"),
        "hook",
        key,
        "claude",
      ],
      {
        cwd: repo.root,
        env: { ...process.env, PROJECT_MEMORY_HOME: home },
        input: JSON.stringify({
          cwd: repo.root,
          session_id: "first",
          turn_id: "turn",
          hook_event_name: "PostToolUse",
          tool_name: name,
          tool_response: "z".repeat(204800),
        }),
      },
    );
  send("Read");
  send("Read");
  send("Edit");
  const entries = run("history") as { details: { summary: string } }[];
  assert.deepEqual(
    entries.map((x) => x.details.summary),
    ["Edit", "Read"],
  );
  assert.doesNotMatch(JSON.stringify(entries), /zzzz/);
  access(home, repo.project, disable);
  configure(home, repo, true);
  const fresh = start("mobile", "claude", "first");
  assert.notEqual(key, fresh);
  assert.throws(() => start("another", "claude", "first"));
  assert.throws(() => run("history"));
  assert.deepEqual(run("history", {}, fresh), entries);

  const deliver = (event: string, data: Record<string, unknown> = {}) =>
    hook(home, repo.root, fresh, "claude", {
      cwd: repo.root,
      session_id: "first",
      hook_event_name: event,
      ...data,
    });
  deliver("UserPromptSubmit", { turn_id: "turn", prompt: "fix mobile" });
  deliver("UserPromptSubmit", { turn_id: "turn", prompt: "run tests" });
  deliver("PostToolUse", { tool_name: "Read" });
  deliver("Stop");
  deliver("PostToolUse", { tool_name: "Read" });
  const summaries = (run("history", {}, fresh) as typeof entries).map(
    (entry) => entry.details.summary,
  );
  assert.deepEqual(summaries, [
    "Read",
    "Turn ended",
    "Read",
    "run tests",
    "fix mobile",
    "Edit",
    "Read",
  ]);
});
