import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, renameSync } from "node:fs";
import { join } from "node:path";
import { measureInventory } from "../../../../server/lessons/inventory/measure.ts";
import { repository } from "./repository.ts";

const shallow = "node --test 'tests/unit/*.test.ts'";
const recursive =
  "node --disable-warning=ExperimentalWarning --test 'tests/unit/**/*.test.ts'";
const active = () => true;

test("a quoted Node test selector skips node_modules even if the path glob matches", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/unit/top.test.ts");
  write("tests/unit/nested/included.test.ts");
  write("tests/unit/fixtures/node_modules/skipped.test.ts");
  commit(shallow);
  const id = commit(recursive);
  assert.equal(measureInventory(root, id, active), "contradicted");
});

test("a valid current search still compares when the parent had no matching tests or invalid JSON", (t) => {
  for (const empty of [true, false]) {
    const { root, write, commit } = repository(t);
    if (empty) commit(shallow);
    else {
      write("package.json", "{");
      commit();
    }
    write("tests/unit/top.test.ts");
    write("tests/unit/nested/deep.test.ts");
    assert.equal(measureInventory(root, commit(recursive), active), "compared");
  }
});

test("only the captured change from incomplete to exact selection verifies, without executing tests", (t) => {
  const { root, write, commit } = repository(t);
  write(
    "tests/unit/direct.test.ts",
    "import fs from 'node:fs'; fs.writeFileSync('ran','yes');",
  );
  write("tests/unit/nested/deeper/one.test.ts");
  write("tests/unit/nested/setup.ts");
  const before = commit(shallow);
  write("package.json", JSON.stringify({ scripts: { test: recursive } }));
  assert.equal(measureInventory(root, before, active), "contradicted");
  const fixed = commit(recursive);
  write("package.json", "{}");
  write("tests/unit/untracked.test.ts");
  assert.equal(measureInventory(root, fixed, active), "verified");
  assert.equal(existsSync(join(root, "ran")), false);
  for (const id of [
    before,
    "HEAD",
    "--help",
    fixed.slice(0, 12),
    fixed + "\n",
    "a".repeat(64),
  ]) {
    assert.equal(measureInventory(root, id, active), "unavailable");
  }
});

test("root, already-recursive and merge commits only compare the two searches", (t) => {
  const { root, write, commit, git } = repository(t);
  write("test/sub/nested.test.cjs");
  const command = 'node --test "test/**/*.test.cjs"';
  const first = commit(command);
  assert.equal(measureInventory(root, first, active), "compared");
  const second = commit(command);
  assert.equal(measureInventory(root, second, active), "compared");
  git("switch", "-q", "--detach", first);
  commit('node --test "test/*.test.cjs"');
  git("merge", "-q", "--no-ff", "--no-commit", second);
  const merge = commit(command);
  assert.equal(measureInventory(root, merge, active), "compared");
});

test("a passing search cannot verify a fix by replacing one expected path with another", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/unit/nested/a.test.ts");
  write("tests/unit/b.test.ts");
  commit(shallow);
  renameSync(
    join(root, "tests/unit/nested/a.test.ts"),
    join(root, "tests/unit/nested/c.test.ts"),
  );
  assert.equal(measureInventory(root, commit(recursive), active), "compared");
  commit(shallow);
  write("tests/unit/d.test.ts");
  assert.equal(measureInventory(root, commit(recursive), active), "compared");
});

test("changing scope, suffix or runner cannot demonstrate a repaired selection", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/unit/nested/a.test.ts");
  write("tests/unit/nested/b.test.js");
  for (const command of [
    "node --test 'tests/*.test.ts'",
    "node --test 'tests/unit/*.test.js'",
    "vitest run",
  ]) {
    commit(command);
    assert.equal(measureInventory(root, commit(recursive), active), "compared");
  }
});

test("empty evidence and a complete shallow search cannot support a comparison", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/unit/docs.md");
  assert.equal(
    measureInventory(root, commit(recursive), active),
    "unavailable",
  );
  write("tests/unit/direct.test.ts");
  assert.equal(
    measureInventory(root, commit(recursive), active),
    "contradicted",
  );
});

test("a recursive selector must actually include the complete independent file set", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/unit/visible/a.test.ts");
  write("tests/unit/.hidden/b.test.ts");
  commit(shallow);
  // A quoted Node glob skips dot directories. Merely containing ** is insufficient.
  assert.equal(
    measureInventory(root, commit(recursive), active),
    "contradicted",
  );
});

test("a full SHA-256 commit is eligible but a matching 40-character prefix is not", (t) => {
  const { root, write, commit } = repository(t, "sha256");
  write("tests/unit/nested/a.test.ts");
  commit(shallow);
  const id = commit(recursive);
  assert.equal(id.length, 64);
  assert.equal(measureInventory(root, id.slice(0, 40), active), "unavailable");
  assert.equal(measureInventory(root, id, active), "verified");
});
