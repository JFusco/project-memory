import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync, spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { mkdtempSync, readFileSync } from "node:fs";
import { fixture } from "../../../fixture.ts";
import { identity } from "../../../../server/projects/identity.ts";
import { access, policy } from "../../../../server/store/access.ts";

test("demo creates a private sibling store and a launcher restricted to one checkout", (t) => {
  const p = fixture(t, false);
  const env = {
    PATH: process.env.PATH,
    TMPDIR: mkdtempSync(join(p.root, "demo's space ")),
    HOME: p.root,
  };
  const args = ["scripts/mac/demo.mjs", "--synthetic"];
  assert.equal(
    spawnSync(process.execPath, [...args, p.repo.root], { env }).status,
    1,
  );
  const cwd = execFileSync(process.execPath, args, {
    env,
    encoding: "utf8",
  }).trim();
  assert.equal(dirname(dirname(cwd)), env.TMPDIR);
  assert.equal(
    execFileSync("git", ["-C", cwd, "status", "--porcelain"], {
      env,
      encoding: "utf8",
    }),
    "",
  );
  const home = join(dirname(cwd), "data");
  const repo = identity(cwd);
  assert.deepEqual(
    { ...access(home, repo.project, policy) },
    { name: "Demo", enabled: 1, events: 0 },
  );
  const skill = join(cwd, ".cursor/skills/project-memory");
  assert.match(
    readFileSync(join(skill, "SKILL.md"), "utf8"),
    /^---\ndisable-model-invocation: true\n/,
  );
  const launch = join(skill, "scripts/review");
  assert.equal(spawnSync(launch, [], { cwd: p.repo.root, env }).status, 1);
  assert.equal(spawnSync(launch, ["save", "extra"], { cwd, env }).status, 2);
  const result = spawnSync(launch, ["save"], {
    cwd,
    env,
    input: "{}",
    encoding: "utf8",
  });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /Project Memory unavailable/);
});
