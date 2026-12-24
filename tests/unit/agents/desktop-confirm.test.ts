import assert from "node:assert/strict";
import { chmodSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { queueFile } from "../../../server/store/desktop-queue.ts";
import { join } from "node:path";
import { test } from "node:test";
import { proposed } from "./desktop-fixture.ts";

const confirm = { action: "confirm" };

test("confirm opens only the original pair and cancellation retains the draft", async (t) => {
  const { open, root, request, git, repo, run, home, inspect, stored } =
    await proposed(t);
  const linked = join(root, "linked");
  git("-C", repo.root, "worktree", "add", "--detach", linked);
  const before = inspect();
  for (const raw of [open, { ...request, checkout: linked }]) {
    let accepted = 0;
    const offers: unknown[] = [];
    const result = await run(
      raw,
      (item) => {
        offers.push([
          item.checkout,
          item.folder,
          item.canConfirm,
          item.canSave,
          !!item.savePair,
        ]);
        return offers.length === 1 ? confirm : { action: "cancel" };
      },
      () => ++accepted === 1,
    );
    assert.equal(result.state, "cancelled");
    assert.deepEqual(offers, [
      [repo.root, home, true, false, false],
      [repo.root, home, undefined, true, true],
    ]);
    assert.equal(accepted, 0);
    assert.deepEqual(inspect(), before);
    assert.equal(stored().installed, false);
  }
});

test("a separate save after confirmation still requires corrected wording and a single acceptance", async (t) => {
  const { open, run, save, inspect } = await proposed(t);
  let accepted = 0;
  const offers: unknown[] = [];
  const result = await run(
    open,
    (item) => {
      offers.push([item.canSave, item.correction, accepted]);
      if (offers.length === 1) return confirm;
      return offers.length === 2
        ? { ...save, fix: "Omit the password label" }
        : save;
    },
    () => ++accepted === 1,
  );
  assert.equal(result.state, "saved");
  assert.deepEqual(offers, [
    [false, undefined, 0],
    [true, undefined, 0],
    [true, "fix", 0],
  ]);
  assert.equal(accepted, 1);
  assert.equal(inspect().rows[0].state, "saved");
  assert.equal((await run(open, () => confirm)).state, "stale");
});

test("a confirmation cannot carry a location, repeat or override a failed binding", async (t) => {
  const { open, run, request, inspect, stored } = await proposed(t);
  let calls = 0;
  assert.equal(
    (await run(open, () => ({ ...confirm, checkout: request.checkout }))).state,
    "unavailable",
  );
  assert.equal(
    (
      await run(open, () => {
        calls++;
        return confirm;
      })
    ).state,
    "stale",
  );
  assert.equal(calls, 2);
  for (const raw of [
    request,
    { ...request, source: join(request.source, "other") },
    { ...request, checkoutId: "0".repeat(64) },
    { ...request, revisionId: "0".repeat(64) },
  ]) {
    const result = await run(raw, (item) => {
      assert.equal(item.canConfirm, undefined);
      return confirm;
    });
    assert.equal(result.state, "stale");
  }
  assert.equal(inspect().rows[0].state, "draft");
  assert.equal(stored().installed, false);
});

test("expiry while reading prevents an editable offer", async (t) => {
  const { open, run, time, stored } = await proposed(t);
  let calls = 0;
  const result = await run(open, () => {
    calls++;
    time.now += 30 * 86400_000;
    return confirm;
  });
  assert.equal(result.state, "stale");
  assert.equal(calls, 1);
  assert.equal(stored().installed, false);
});

test("a changed commit after confirming still prevents a save", async (t) => {
  const { open, run, git, repo, save, stored, inspect } = await proposed(t);
  let accepted = 0;
  const result = await run(
    open,
    (item) => {
      if (item.canConfirm) return confirm;
      git(
        "-C",
        repo.root,
        "commit",
        "--allow-empty",
        "-m",
        "Change during editing",
      );
      return save;
    },
    () => ++accepted === 1,
  );
  assert.equal(result.state, "stale");
  assert.equal(accepted, 0);
  assert.equal(stored().installed, false);
  assert.equal(inspect().rows[0].state, "draft");
});

for (const side of ["project", "queue"]) {
  test(`confirmation does not repair an unsafe ${side} journal`, async (t) => {
    const { open, run, home, directory, repo, stored, inspect } =
      await proposed(t);
    const project = join(home, repo.project + ".sqlite");
    const queue = queueFile(directory).file;
    const journal = (side === "project" ? project : queue) + "-journal";
    const snapshot = () =>
      [project, queue, journal].map((p) => readFileSync(p));
    let before: Buffer[] = [];
    let presented = 0,
      accepted = 0;
    const result = await run(
      open,
      () => {
        presented++;
        writeFileSync(journal, "Unsafe rollback sidecar", { mode: 0o600 });
        chmodSync(journal, 0o644);
        before = snapshot();
        return confirm;
      },
      () => ++accepted === 1,
    );
    assert.equal(result.state, "recovery");
    assert.equal(presented, 1);
    assert.equal(accepted, 0);
    assert.deepEqual(snapshot(), before);
    unlinkSync(journal);
    assert.equal(stored().installed, false);
    assert.equal(inspect().rows[0].state, "draft");
  });
}
