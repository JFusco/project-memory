import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { join } from "node:path";
import { checkoutIdentity } from "../../../server/projects/checkout.ts";
import { proposed } from "./desktop-fixture.ts";

test("Activity pins compare without selecting a saved folder", async (t) => {
  const { open, repo, run, inspect, stored } = await proposed(t);
  const { checkoutId, revisionId } = checkoutIdentity(repo.root);
  const pinned = { ...open, checkout: repo.root, checkoutId, revisionId };
  let views = 0;
  const result = await run(pinned, (panel) => {
    views++;
    if (views === 1) {
      assert.equal(panel.canSave, false);
      assert.equal(panel.canConfirm, true);
      return { action: "confirm" };
    }
    assert.equal(panel.canSave, true);
    return { action: "cancel" };
  });
  assert.equal(result.state, "cancelled");
  assert.equal(views, 2);
  for (const key of ["checkoutId", "revisionId"]) {
    let offered = false;
    const refusal = await run({ ...pinned, [key]: "0".repeat(64) }, (panel) => {
      offered = true;
      assert.equal(panel.canSave, false);
      assert.equal(panel.canConfirm, undefined);
      return { action: "confirm" };
    });
    assert.ok(offered);
    assert.equal(refusal.state, "stale");
  }
  assert.equal(stored().installed, false);
  assert.equal(inspect().rows[0].state, "draft");
});

test("a comparison-only pin still applies after the first display", async (t) => {
  const { open, repo, git, run, stored } = await proposed(t);
  const { checkoutId, revisionId } = checkoutIdentity(repo.root);
  let views = 0;
  const result = await run(
    { ...open, checkout: repo.root, checkoutId, revisionId },
    (panel) => {
      views++;
      assert.equal(panel.canConfirm, true);
      git(
        "-C",
        repo.root,
        "commit",
        "--allow-empty",
        "-m",
        "Change during preview",
      );
      return { action: "confirm" };
    },
  );
  assert.equal(result.state, "stale");
  assert.equal(views, 1);
  assert.equal(stored().installed, false);
});

test("a recoverable project read during confirmation never opens the project a second time", async (t) => {
  const { open, home, repo, run, stored, inspect } = await proposed(t);
  const project = join(home, repo.project + ".sqlite");
  const exec = DatabaseSync.prototype.exec;
  let calls = 0;
  let accepted = 0;
  const spy = t.mock.method(
    DatabaseSync.prototype,
    "exec",
    function (this: DatabaseSync, sql: string) {
      if (this.location() === project && ++calls === 1)
        throw Object.assign(Error("Read requires recovery"), { errcode: 776 });
      return exec.call(this, sql);
    },
  );
  let result;
  try {
    result = await run(
      open,
      () => ({ action: "confirm" }),
      () => ++accepted === 1,
    );
  } finally {
    spy.mock.restore();
  }
  assert.equal(result.state, "recovery");
  assert.equal(calls, 1);
  assert.equal(accepted, 0);
  assert.equal(stored().installed, false);
  assert.equal(inspect().rows[0].state, "draft");
});
