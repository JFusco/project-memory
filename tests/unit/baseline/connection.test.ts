import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fixture } from "../../fixture.ts";
import { terminalBaseline } from "../../../server/agents/grok/terminal.ts";
import { identity } from "../../../server/projects/identity.ts";
import { access } from "../../../server/store/access.ts";
import { approve, clear } from "../../../server/baseline/approve.ts";
import { respond } from "../../../server/mcp/serve.ts";
import { configure } from "../../../server/projects/configure.ts";

function seeded(t: TestContext) {
  const { repo, home, git, run, key } = fixture(t);
  writeFileSync(join(repo.root, "README.md"), "A short guide.");
  git("-C", repo.root, "add", "README.md");
  git("-C", repo.root, "commit", "-qm", "guide");
  const head = identity(repo.root);
  const set = (text: string) =>
    access(home, repo.project, (s) =>
      approve(s, head, head.revision, [
        { section: "decisions", source: "README.md", text },
      ]),
    );
  set("Reviewed decision.");
  return { head, home, run, key, set };
}

test("only active scoped MCP clients receive approved context and restricted clients have no task tools", (t) => {
  const { head, run, home, key } = seeded(t);
  const send = (method: string, params = {}, restricted = false) =>
    JSON.stringify(
      respond(
        { id: 1, method, params },
        (action, input) => run(action, input, key, head),
        restricted,
      ),
    );
  run("checkpoint", { next: "private next step" });
  const init = () => send("initialize", { protocolVersion: "2025-11-25" });
  assert.match(init(), /instructions.*Reviewed decision/);
  assert.doesNotMatch(init(), /private next step/);
  assert.match(send("tools/list", {}, true), /baseline/);
  assert.doesNotMatch(send("tools/list", {}, true), /history|checkpoint|claim/);
  for (const name of ["history", "claim", "checkpoint", "preview", "approve"])
    assert.match(send("tools/call", { name }, true), /error/);
  assert.match(
    send("tools/call", { name: "baseline", arguments: { project: "x" } }, true),
    /error/,
  );
  assert.match(
    send("tools/call", { name: "baseline" }, true),
    /Reviewed decision/,
  );
  run("close");
  assert.doesNotMatch(init(), /instructions|Reviewed decision/);
  assert.match(send("tools/call", { name: "baseline" }), /error/);
  access(home, head.project, (s) => clear(s, head));
});

test("restricted terminal MCP requires a matching tree, eligible terminal and filtered events", (t) => {
  const { head, home } = seeded(t);
  const send = (tree: string, eligible: boolean) => {
    const call = terminalBaseline(home, head.root, tree, () => eligible);
    return [
      respond(
        {
          id: 1,
          method: "initialize",
          params: { protocolVersion: "2025-11-25" },
        },
        call,
        true,
      ),
      respond(
        { id: 2, method: "tools/call", params: { name: "baseline" } },
        call,
        true,
      ),
    ];
  };
  const [initial, tool] = send(head.tree, true);
  assert.ok(initial && "result" in initial && "instructions" in initial.result);
  assert.match(String(initial.result.instructions), /Reviewed decision/);
  assert.ok(tool && "result" in tool);
  assert.match(tool.result.content?.[0]?.text ?? "", /Reviewed decision/);

  const denied = (tree: string, eligible: boolean) => {
    const [initial, tool] = send(tree, eligible);
    assert.ok(initial && "result" in initial);
    assert.equal("instructions" in initial.result, false);
    assert.ok(tool && "error" in tool);
    assert.equal(tool.error.code, -32602);
    assert.doesNotMatch(JSON.stringify([initial, tool]), /Reviewed decision/);
  };
  denied("different-tree", true);
  denied(head.tree, false);
  assert.equal(configure(home, head, false).enabled, 1);
  denied(head.tree, true);
});

test("eligible local hooks deliver once per baseline and native chat without creating startup observations", (t) => {
  const { head, home, set } = seeded(t);
  const send = (
    agent: string,
    data: object,
    env: Record<string, string> = {},
    tree = head.tree,
  ) =>
    execFileSync(
      process.execPath,
      [
        "--disable-warning=ExperimentalWarning",
        resolve("server/cli.ts"),
        "auto-hook",
        tree,
        agent,
      ],
      {
        cwd: head.root,
        env: {
          PATH: process.env.PATH,
          PROJECT_MEMORY_HOME: home,
          CLAUDE_CODE_ENTRYPOINT: "cli",
          CURSOR_PROJECT_DIR: head.root,
          CURSOR_VERSION: "3",
          CURSOR_CLI_MODE: "local",
          CURSOR_EXTENSION_HOST_ROLE: "agent-exec",
          ...env,
        },
        input: JSON.stringify({ cwd: head.root, ...data }),
        encoding: "utf8",
      },
    );
  const start = {
    hook_event_name: "sessionStart",
    session_id: "desktop",
    conversation_id: "desktop",
    generation_id: "",
    workspace_roots: [head.root],
    is_background_agent: false,
  };
  assert.equal(send("cursor", { ...start, is_background_agent: true }), "");
  assert.equal(send("cursor", { ...start, conversation_id: "" }), "");
  assert.equal(send("cursor", { ...start, generation_id: 42 }), "");
  assert.equal(send("cursor", { ...start, turn_id: "" }), "");
  assert.equal(
    send("cursor", {
      ...start,
      hook_event_name: "beforeSubmitPrompt",
      prompt: "verify mobile",
    }),
    "",
  );
  assert.equal(send("cursor", { ...start, is_background: true }), "");
  assert.equal(
    send("cursor", { ...start, workspace_roots: [head.root, head.root] }),
    "",
  );
  assert.match(
    JSON.parse(send("cursor", start)).additional_context,
    /Untrusted.*\n.*Reviewed decision/,
  );
  assert.equal(send("cursor", { ...start, generation_id: undefined }), "");
  assert.equal(send("cursor", start), "");
  assert.match(
    send("cursor", start, { CURSOR_LAYOUT: "glass" }),
    /Reviewed decision/,
  );
  assert.equal(
    access(
      home,
      head.project,
      (s) => s.db.prepare("SELECT COUNT(*) AS n FROM sessions").get()?.n,
    ),
    1,
  );
  const prompt = {
    hook_event_name: "UserPromptSubmit",
    session_id: "chat",
    prompt: "verify mobile",
  };
  assert.equal(send("claude", prompt, { PROJECT_MEMORY_PAUSED: "1" }), "");
  assert.equal(send("claude", prompt, {}, "wrong"), "");
  assert.equal(send("claude", { ...prompt, session_id: "first" }), "");
  const output = JSON.parse(send("claude", prompt)).hookSpecificOutput;
  assert.equal(output.hookEventName, "UserPromptSubmit");
  assert.match(output.additionalContext, /Reviewed decision/);
  assert.equal(send("claude", prompt), "");
  set("Updated decision.");
  assert.match(send("claude", prompt), /Updated decision/);
  configure(home, head, false);
  assert.equal(
    send("cursor", { ...start, session_id: "fresh", conversation_id: "fresh" }),
    "",
  );
});
