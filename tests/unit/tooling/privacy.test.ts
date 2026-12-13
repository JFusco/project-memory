import { test } from "node:test";
import { execFileSync, spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
test("staged session source is distinct from private exports", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "private-check-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")),
  );
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd, env, stdio: "ignore" });
  git("init", "-q");
  const check = () =>
    spawnSync(process.execPath, [resolve("scripts/staged-privacy.mjs")], {
      cwd,
      env,
    }).status;
  function stage(path: string, text = "fixture") {
    mkdirSync(join(cwd, dirname(path)), { recursive: true });
    writeFileSync(join(cwd, path), text);
    git("add", "-f", path);
  }
  stage("server/sessions/start.ts");
  stage("tests/unit/sessions/start.test.ts");
  assert.equal(check(), 0);
  for (const path of [
    "sessions/run.jsonl",
    ".state/x",
    "transcripts/a.md",
    "server/store/cache.db",
    "server/sessions/notes.md",
    "server/sessions/.env",
  ]) {
    stage(path);
    assert.notEqual(check(), 0, path);
    git("rm", "--cached", "-f", path);
  }
  stage("notes.md", "ghp_" + "x".repeat(30));
  assert.notEqual(check(), 0);
});
