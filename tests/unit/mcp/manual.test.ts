import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, symlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fixture } from "../../fixture.ts";
import { respond } from "../../../server/mcp/serve.ts";

test("two real stdio connections and one operator terminal share only committed handoffs", (t) => {
  const { home, root, repo, start, run } = fixture(t, false);
  const keys = ["one", "two", "three"].map((name) =>
    start("mobile", "manual", name),
  );
  execFileSync(
    "python3",
    [
      resolve("tests/unit/mcp/terminal.py"),
      process.execPath,
      resolve("server/cli.ts"),
    ],
    {
      input: JSON.stringify(keys),
      cwd: repo.root,
      env: { PATH: process.env.PATH, HOME: root, PROJECT_MEMORY_HOME: home },
      timeout: 30000,
    },
  );
  assert.equal((run("history") as unknown[]).length, 2);
});
test("both manual commands refuse the default home and its aliases", (t) => {
  const { root, repo } = fixture(t, false);
  const parent = join(root, "Library", "Application Support");
  const home = join(parent, "Project Memory");
  mkdirSync(home, { recursive: true, mode: 0o700 });
  const alias = join(root, "alias");
  symlinkSync(parent, alias);
  const paths = [home, join(alias, "Project Memory")];
  const caseVariant = join(parent, "project memory");
  if (existsSync(caseVariant)) paths.push(caseVariant);
  for (const path of paths) {
    execFileSync(
      "python3",
      [
        resolve("tests/unit/mcp/terminal.py"),
        process.execPath,
        resolve("server/cli.ts"),
        "--refuse-default",
      ],
      {
        cwd: repo.root,
        env: { PATH: process.env.PATH, HOME: root, PROJECT_MEMORY_HOME: path },
        timeout: 30000,
      },
    );
  }
});
test("ordinary tools and redirected input cannot opt into manual save", (t) => {
  const { home, root, repo } = fixture(t, false);
  const calls: string[] = [];
  const dispatch = (name: string) => {
    calls.push(name);
    return {};
  };
  const listed = respond({ method: "tools/list", id: 1 }, dispatch);
  assert.ok(listed && "result" in listed);
  assert.ok("tools" in listed.result && listed.result.tools);
  const names = listed.result.tools.map((tool) => tool.name);
  for (const [name, args] of [
    ["save", { next: "Check rounding" }],
    ["resume", {}],
  ] as const) {
    assert.ok(!names.includes(name));
    const result = respond(
      { method: "tools/call", id: 1, params: { name, arguments: args } },
      dispatch,
    );
    assert.ok(result && "error" in result);
  }
  assert.deepEqual(calls, []);
  for (const action of ["handoff", "handoff-mcp"]) {
    const result = spawnSync(
      process.execPath,
      [resolve("server/cli.ts"), action, "--isolated"],
      {
        cwd: repo.root,
        env: { PATH: process.env.PATH, HOME: root, PROJECT_MEMORY_HOME: home },
        input: "resume\n",
        encoding: "utf8",
      },
    );
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Project Memory unavailable/);
    assert.equal(result.stdout, "");
  }
});
