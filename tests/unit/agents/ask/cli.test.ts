import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync, spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { mkdirSync, readFileSync } from "node:fs";
import { fixture } from "../../../fixture.ts";

test("only the explicit desktop skill is emitted and both commands use its local launcher", () => {
  const base = readFileSync("skills/project-memory/SKILL.md", "utf8");
  const printed = execFileSync(
    process.execPath,
    ["scripts/desktop-skill.mjs"],
    { encoding: "utf8" },
  );
  assert.equal(printed.replace("disable-model-invocation: true\n", ""), base);
  assert.match(
    printed,
    /^---\ndisable-model-invocation: true\nname: project-memory\n/,
  );
  assert.match(
    printed,
    /\n\.cursor\/skills\/project-memory\/scripts\/review\n/,
  );
  assert.match(printed, /scripts\/review save/);
  assert.doesNotMatch(
    printed,
    /PROJECT_MEMORY_HOME|pbpaste|pbcopy|osascript|--isolated/,
  );
});

test("without isolation or with invalid arguments the CLI fails before any local dialog", (t) => {
  const p = fixture(t, false);
  const home = join(p.root, "Library", "Application Support", "Project Memory");
  mkdirSync(home, { recursive: true, mode: 0o700 });
  for (const [args, store] of [
    [["--isolated"], ""],
    [["--isolated"], home],
    [[], p.home],
    [["--isolated", "open"], p.home],
    [["--isolated", "save", "approved"], p.home],
    [["--isolated", "save"], p.home],
  ] as const) {
    const out = spawnSync(
      process.execPath,
      [
        "--disable-warning=ExperimentalWarning",
        resolve("server/cli.ts"),
        "ask",
        ...args,
      ],
      {
        cwd: p.repo.root,
        input: '{"next":"sensitive example"}',
        env: {
          PATH: process.env.PATH,
          HOME: p.root,
          PROJECT_MEMORY_HOME: store,
        },
        encoding: "utf8",
        timeout: 10000,
      },
    );
    assert.equal(out.status, 1);
    assert.equal(out.stdout, "");
    assert.doesNotMatch(out.stderr, /sensitive example|PM-/);
  }
});
