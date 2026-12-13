import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  interactive,
  excludedModes,
} from "../../../server/agents/interactive.ts";
import { autoSettings } from "../../../server/agents/configuration.ts";
test("interactive host checks reject headless, unknown and automation markers", () => {
  assert.equal(
    interactive("grok", { GROK_AGENT_HOST_RUN_KIND: "headless" }),
    false,
  );
  assert.equal(
    interactive("grok", { GROK_AGENT_HOST_RUN_KIND: "interactive" }),
    true,
  );
  assert.equal(
    interactive("codex", { CODEX_AUTOMATION_ID: "job" }, () => true),
    false,
  );
  assert.equal(
    interactive("codex", {}, () => false),
    false,
  );
  assert.equal(interactive("cursor", {}), false);
  assert.equal(
    interactive("claude", { CLAUDE_CODE_ENTRYPOINT: "cli", CI: "true" }),
    false,
  );
  assert.equal(
    interactive("claude", { CLAUDE_CODE_ENTRYPOINT: "sdk-cli" }),
    false,
  );
  for (const host of ["codex", "claude", "cursor", "grok", "grok-build"]) {
    const config = autoSettings(host, "fixture-tree");
    assert.equal(
      Object.keys(config.hooks).length,
      ["cursor", "grok-build"].includes(host) ? 4 : 3,
    );
    assert.match(JSON.stringify(config), /auto-hook/);
    assert.doesNotMatch(JSON.stringify(config), /mcpServers/);
  }
});

test("reject terminal service processes with a controlling tty but keep the desktop server eligible", () => {
  const input = [
    "codex exec task",
    "codex review",
    "codex mcp-server",
    "codex app-server",
    "codex proto",
    "codex --no-alt-screen",
  ].join("\n");
  const rejected = (terminal: boolean) =>
    execFileSync("grep", ["-E", excludedModes(terminal)], {
      input,
      encoding: "utf8",
    })
      .trim()
      .split("\n");
  assert.deepEqual(rejected(true), input.split("\n").slice(0, 5));
  assert.deepEqual(rejected(false), ["codex exec task", "codex review"]);
});
test("local editor and Agents Window report different foreground signals", () => {
  const base = {
    CURSOR_CLI_MODE: "local",
    CURSOR_PROJECT_DIR: "/project",
    CURSOR_VERSION: "3",
  };
  assert.equal(
    interactive("cursor", {
      ...base,
      CURSOR_EXTENSION_HOST_ROLE: "agent-exec",
    }),
    true,
  );
  assert.equal(
    interactive("grok-build", { ...base, CURSOR_LAYOUT: "glass" }),
    true,
  );
  assert.equal(
    interactive("grok-build", {
      ...base,
      CURSOR_LAYOUT: "glass",
      CURSOR_CLI_MODE: "cloud",
    }),
    false,
  );
  assert.equal(
    interactive("cursor", {
      ...base,
      CURSOR_BACKGROUND_AGENT: "1",
      CURSOR_EXTENSION_HOST_ROLE: "agent-exec",
    }),
    false,
  );
});
