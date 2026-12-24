import { execFileSync, spawn } from "node:child_process";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { once } from "node:events";
import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "../../../fixture.ts";
import { access } from "../../../../server/store/access.ts";

const preload = pathToFileURL(
  resolve("tests/unit/agents/codex/reminder-client.ts"),
).href;
export function observer(t: TestContext) {
  const f = fixture(t);
  const { repo, home } = f;
  const cwd = repo.root;
  const env = {
    PATH: process.env.PATH,
    CODEX_INTERNAL_ORIGINATOR_OVERRIDE: "Codex Desktop",
    NODE_OPTIONS: "--import=" + preload,
  };
  function config(folder: string | undefined = home, ...args: string[]) {
    const raw = execFileSync(
      process.execPath,
      [
        "--disable-warning=ExperimentalWarning",
        resolve("server/cli.ts"),
        "auto-settings",
        ...args,
      ],
      {
        cwd,
        env: { PATH: env.PATH, PROJECT_MEMORY_HOME: folder },
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      },
    );
    return JSON.parse(raw).hooks;
  }
  const hooks = config(home, "codex", "--draft-reminder");
  const payload = { session_id: "sample-chat", turn_id: "sample-turn", cwd };
  const edit = {
    ...payload,
    hook_event_name: "PostToolUse",
    tool_name: "apply_patch",
    workspace_roots: [cwd],
  };
  async function send(
    data: Record<string, unknown>,
    host = "desktop",
    commands = hooks,
    folder?: string,
  ) {
    const event = String(data.hook_event_name);
    const child = spawn(
      "/bin/sh",
      ["-c", commands[event][0].hooks[0].command],
      {
        cwd,
        env: { ...env, EXAMPLE_HOST: host, PROJECT_MEMORY_HOME: folder },
        stdio: ["pipe", "pipe", "pipe"],
      },
    );
    let result = "",
      errors = "";
    child.stdout.on("data", (chunk) => (result += chunk));
    child.stderr.on("data", (chunk) => (errors += chunk));
    child.stdin.end(JSON.stringify(data));
    const [code] = await once(child, "close");
    assert.equal(code, 0, errors);
    assert.equal(errors, "");
    return result ? JSON.parse(result) : undefined;
  }
  const start = (turn_id = payload.turn_id) =>
    send({
      ...payload,
      turn_id,
      hook_event_name: "UserPromptSubmit",
      prompt: "Fix export tests",
    });
  const count = () =>
    access(
      home,
      repo.project,
      ({ db }) =>
        db.prepare("SELECT COUNT(*) AS n FROM records WHERE kind='tool'").get()
          ?.n,
    );
  return {
    ...f,
    startTask: f.start,
    hooks,
    payload,
    edit,
    send,
    start,
    count,
    config,
  };
}
