import assert from "node:assert/strict";
import { renameSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { inventoryRecurrence } from "../../../../server/lessons/inventory/recurrence.ts";
import { repository } from "./repository.ts";

const shallow = 'node --test "test/*.test.js"';
const recursive = 'node --test "test/**/*.test.js"';
const active = () => true;

test("a sibling of the repair remains unrelated even with a replacement parent", (t) => {
  const { root, write, git, commit } = repository(t);
  write("test/sub/a.test.js");
  const parent = commit(shallow);
  const fixed = commit(recursive);
  git("switch", "-q", "--detach", parent);
  const sibling = commit(shallow);
  assert.equal(inventoryRecurrence(root, sibling, fixed, active), false);
  git("replace", "--graft", sibling, fixed);
  assert.equal(git("rev-parse", "HEAD^"), fixed);
  assert.equal(inventoryRecurrence(root, sibling, fixed, active), false);
});

test("only available full commit IDs qualify and HEAD must stay current throughout", (t) => {
  const { root, base, write, git, commit } = repository(t, "sha256");
  write("test/sub/a.test.js");
  commit(shallow);
  const fixed = commit(recursive);
  const current = commit(shallow);
  assert.equal(inventoryRecurrence(root, current, fixed, active), true);
  git("tag", "-a", "fix", "-m", "fix", fixed);
  for (const id of [
    "HEAD^",
    "--help",
    fixed.slice(0, 40),
    git("rev-parse", "fix"),
  ]) {
    assert.equal(inventoryRecurrence(root, current, id, active), false);
  }
  let validations = 0;
  assert.equal(
    inventoryRecurrence(root, current, fixed, () => {
      if (++validations === 2) git("update-ref", "HEAD", fixed);
      return true;
    }),
    false,
  );
  assert.equal(git("rev-parse", "HEAD"), fixed);
  git("update-ref", "HEAD", current);
  const blob = git("rev-parse", fixed + ":package.json");
  renameSync(
    join(root, ".git/objects", blob.slice(0, 2), blob.slice(2)),
    join(base, "missing"),
  );
  assert.equal(inventoryRecurrence(root, current, fixed, active), false);
});

test("cancellation, a shorter caller deadline and the shared two second ceiling discard the result", (t) => {
  const { root, write, commit } = repository(t);
  write("test/sub/a.test.js");
  commit(shallow);
  const fixed = commit(recursive);
  const current = commit(shallow);
  assert.equal(inventoryRecurrence(root, current, fixed, active), true);
  let checks = 0;
  assert.equal(
    inventoryRecurrence(root, current, fixed, () => ++checks < 4),
    false,
  );
  assert.equal(
    inventoryRecurrence(root, current, fixed, active, performance.now() - 1),
    false,
  );
  let elapsed = 0;
  const clock = t.mock.method(performance, "now", () => (elapsed += 200));
  assert.equal(inventoryRecurrence(root, current, fixed, active, 30000), false);
  clock.mock.restore();
});
