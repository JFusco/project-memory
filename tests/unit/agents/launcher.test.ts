import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  blockedModes,
  launcher,
} from "../../../server/agents/grok/launcher.ts";

test("direct and bundled launches check the actual Grok terminal for excluded modes", () => {
  const home = "/opt/synthetic";
  const terminal = { parent: "1", tty: "ttys001", command: "grok" };
  const shell = { parent: "2", tty: "??", command: "/bin/sh" };
  const runtime = {
    parent: "3",
    tty: "??",
    command: `${home}/.grok/runtime/${"e".repeat(64)}/node/bin/node`,
  };
  const hosts = new Map([
    ["2", terminal],
    ["3", shell],
    ["4", runtime],
  ]);
  const check = (start: string, eligible = true) =>
    launcher(
      start,
      (pid) => hosts.get(pid),
      (pid, parent, excluded) => {
        assert.equal(excluded, blockedModes);
        assert.equal(pid, "2");
        assert.equal(parent, "1");
        return eligible;
      },
      home,
    );
  for (const pid of ["2", "4"]) {
    assert.equal(check(pid), true);
    assert.equal(check(pid, false), false);
  }
  assert.equal(check("3"), false);
  for (const [pid, change] of [
    ["4", { command: "/usr/bin/node" }],
    ["4", { command: runtime.command.replace(home, "/opt/other") }],
    ["4", { command: runtime.command + "-extra" }],
    ["4", { command: runtime.command.replace("e".repeat(64), "latest") }],
    ["4", { tty: "ttys001" }],
    ["3", { command: "/bin/bash" }],
    ["3", { tty: "ttys001" }],
    ["3", { parent: "5" }],
    ["2", { tty: "??" }],
    ["2", { command: "not-grok" }],
  ] as const) {
    const original = hosts.get(pid)!;
    hosts.set(pid, { ...original, ...change });
    assert.equal(check("4"), false);
    hosts.set(pid, original);
  }
});

test("Grok terminal mode matching excludes headless and agent launches", () => {
  const rejected = [
    "grok -p x",
    "grok --headless",
    "grok --output-format json",
    "grok agent",
    "grok exec",
    "cursor-agent --print",
  ];
  const input = [
    ...rejected,
    "grok",
    "/opt/tools/bin/cursor-agent",
    "grok --resume",
  ].join("\n");
  const matches = execFileSync("grep", ["-E", blockedModes], {
    input,
    encoding: "utf8",
  });
  assert.deepEqual(matches.trimEnd().split("\n"), rejected);
});
