import assert from "node:assert/strict";
import { test } from "node:test";
import { join } from "node:path";
import { mkdirSync, renameSync } from "node:fs";
import { proposed } from "./desktop-fixture.ts";
import { checkoutIdentity } from "../../../server/projects/checkout.ts";
import { access } from "../../../server/store/access.ts";
import { setLearning } from "../../../server/projects/learning.ts";

test("a replacement directory with the exact same Git repository and commit cannot receive the draft", async (t) => {
  const { repo, request, run, save, root, stored, inspect } = await proposed(t);
  assert.equal("checkoutId" in request, false);
  const original = checkoutIdentity(repo.root);
  const old = join(root, "old-checkout");
  renameSync(repo.root, old);
  mkdirSync(repo.root);
  renameSync(join(old, ".git"), join(repo.root, ".git"));
  const current = checkoutIdentity(repo.root);
  assert.deepEqual(current.repo, original.repo);
  assert.notEqual(current.checkoutId, original.checkoutId);
  let reviewed = false;
  assert.equal(
    (
      await run(request, (item) => {
        assert.equal(item.canSave, false);
        reviewed = true;
        return save;
      })
    ).state,
    "stale",
  );
  assert.ok(reviewed);
  assert.equal(stored().installed, false);
  assert.equal(inspect().rows[0].state, "draft");
});

test("a new learning period on the same project never inherits a save decision", async (t) => {
  const { run, request, home, repo, save, inspect } = await proposed(t);
  const result = await run(request, () => {
    access(home, repo.project, (s) => setLearning(s, repo.project, false));
    access(home, repo.project, (s) => setLearning(s, repo.project, true));
    return save;
  });
  assert.notEqual(result.state, "saved");
  assert.equal(inspect().rows[0].state, "draft");
  assert.equal(
    (
      await run(request, (item) => {
        assert.equal(item.canSave, false);
        return { action: "dismiss" };
      })
    ).state,
    "dismissed",
  );
});

test("a backward clock pauses review and expiry during a decision cannot promote a stale lesson", async (t) => {
  const { run, request, time, save, stored, list } = await proposed(t);
  time.now--;
  assert.equal((await run(request, () => save)).state, "clock");
  time.now++;
  const result = await run(request, () => {
    time.now += 30 * 86400_000;
    return save;
  });
  assert.equal(result.state, "stale");
  assert.equal(stored().installed, false);
  assert.equal((await list()).items.length, 0);
});
