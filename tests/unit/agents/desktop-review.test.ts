import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { chmodSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { queueFile } from "../../../server/store/desktop-queue.ts";
import { proposed } from "./desktop-fixture.ts";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";

test("a Desktop decision saves exactly the reviewed words and consumes only that draft", async (t) => {
  const {
    list,
    selected,
    directory,
    request,
    run,
    save,
    inspect,
    stored,
    sender,
  } = await proposed(t);
  const before = inspect().rows[0];
  const fix = "Continue reading while another page is available";
  let accepted = 0;
  const state = await run(
    request,
    (item) => {
      assert.ok(item.canSave && item.sameRevision);
      assert.equal(item.checkout, selected.checkout);
      assert.equal(item.folder, selected.source);
      assert.equal(item.fix, save.fix);
      assert.equal(stored().installed, false);
      assert.equal(inspect().rows[0].state, "draft");
      return { ...save, fix };
    },
    () => ++accepted === 1,
  );
  assert.equal(state.state, "saved");
  assert.equal(accepted, 1);
  assert.deepEqual(await list(), {
    state: "list",
    items: [],
    withheld: 0,
    more: false,
    capacity: "available",
  });
  assert.equal((await run(request, () => save)).state, "stale");
  sender()();
  assert.deepEqual(
    inspect().rows.map((row) => [
      row.state,
      row.created,
      row.problem,
      row.fix,
      row.check,
    ]),
    [["saved", before.created, null, null, null]],
  );
  const listing = { ...selected, action: "list", kind: "saved", page: 0 };
  const details = (await reviewOnMac(listing)).data!;
  assert.equal(details.value.items.length, 1);
  const { value, binding, checkoutId, revisionId } = details;
  const read = {
    ...listing,
    action: "open",
    binding,
    checkoutId,
    revisionId,
    ref: value.items[0].ref,
  };
  let seen = false;
  const removed = await reviewOnMac(
    read,
    (item) => {
      assert.equal(item.fix, fix);
      assert.deepEqual(item.agents, []);
      assert.equal(item.hintOptIn, undefined);
      seen = true;
      return { action: "forget" };
    },
    Date.now,
    () => true,
    () => true,
    () => directory,
  );
  assert.ok(seen);
  assert.equal(removed.state, "forgotten");
  sender()();
  assert.equal(inspect().rows[0].state, "saved");
});

test("an unconfirmed preview refuses direct saves but allows cancellation and dismissal", async (t) => {
  const { open, repo, git, home, root, run, save, stored, inspect, request } =
    await proposed(t);
  const linked = join(root, "linked");
  git("-C", repo.root, "worktree", "add", "--detach", linked);
  for (const raw of [
    open,
    { ...request, checkout: linked },
    { ...request, checkoutId: "0".repeat(64) },
    { ...request, revisionId: "0".repeat(64) },
    { ...request, source: join(root, "other") },
  ]) {
    let displayed = false;
    assert.equal(
      (
        await run(raw, (item) => {
          displayed = true;
          assert.equal(item.checkout, repo.root);
          assert.equal(item.folder, home);
          assert.equal(item.canSave, false);
          assert.equal(item.sameRevision, null);
          return save;
        })
      ).state,
      "stale",
    );
    assert.ok(displayed);
  }
  assert.equal(
    (await run(open, () => ({ action: "cancel" }))).state,
    "cancelled",
  );
  assert.equal(inspect().rows[0].state, "draft");
  assert.equal(
    (await run(open, () => ({ action: "dismiss" }))).state,
    "dismissed",
  );
  assert.equal(inspect().rows[0].state, "dismissed");
  assert.equal(inspect().rows[0].fix, null);
  assert.equal(stored().installed, false);
});

for (const side of ["project", "queue"]) {
  test(`an unsafe ${side} journal blocks Unassigned without changing either store`, async (t) => {
    const {
      directory,
      home,
      repo,
      run,
      selected,
      request,
      time,
      inspect,
      stored,
    } = await proposed(t);
    const main = join(home, repo.project + ".sqlite");
    const queue = queueFile(directory).file;
    const journal = (side === "project" ? main : queue) + "-journal";
    const paths = [main, queue, journal];
    writeFileSync(journal, "Unsafe rollback sidecar", { mode: 0o600 });
    chmodSync(journal, 0o644);
    const before = paths.map((path) => readFileSync(path));
    time.now++;
    let presented = 0;
    let accepted = 0;
    const listed = await run({
      ...selected,
      action: "unassignedList",
      page: 0,
    });
    const opened = await run(
      request,
      () => {
        presented++;
      },
      () => !!++accepted,
    );
    assert.deepEqual(listed, { state: "recovery" });
    assert.deepEqual(opened, { state: "recovery" });
    assert.equal(presented, 0);
    assert.equal(accepted, 0);
    assert.deepEqual(
      paths.map((path) => readFileSync(path)),
      before,
    );
    unlinkSync(journal);
    assert.equal(stored().installed, false);
    assert.equal(inspect().rows[0].state, "draft");
  });
}
