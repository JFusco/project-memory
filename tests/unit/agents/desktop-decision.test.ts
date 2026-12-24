import { test } from "node:test";
import assert from "node:assert/strict";
import { copyFileSync, existsSync, renameSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { proposed } from "./desktop-fixture.ts";
import { queueFile, withQueue } from "../../../server/store/desktop-queue.ts";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";
import { access } from "../../../server/store/access.ts";
import { initializeInbox } from "../../../server/store/inbox.ts";
import { read } from "../../../server/store/read.ts";
import { configure } from "../../../server/projects/configure.ts";

test("changing the original text invalidates an outstanding review even if the deduplication key matches", async (t) => {
  const { inspect, request, run, save, list, directory } = await proposed(t);
  withQueue(directory, {}, (q) =>
    q.db.exec("UPDATE desktop_drafts SET problem='Read only the FIRST page'"),
  );
  assert.equal((await run(request, () => save)).state, "stale");
  const current = (await list()).items[0];
  assert.equal(current.problem, "Read only the FIRST page");
  assert.equal(
    (await run({ ...request, ref: current.ref }, () => save)).state,
    "saved",
  );
  assert.equal(inspect().rows[0].state, "saved");
});

test("correctable edits keep the user's changes but do not authorize claims or a second decision", async (t) => {
  const { run, save, request, inspect, stored } = await proposed(t);
  for (const invalid of [
    { ...save, claim: true },
    { ...save, agents: [] },
    { ...save, hintOptIn: true },
    { ...save, check: "2026-12-23T12:34:56Z ERROR rejected request" },
  ]) {
    assert.notEqual((await run(request, () => invalid)).state, "saved");
  }
  assert.equal(stored().installed, false);
  const fix = "Request pages until the server stops returning a cursor";
  let pass = 0;
  const result = await run(request, (item) => {
    if (++pass === 1) return { ...save, fix, check: fix };
    assert.equal(item.correction, "distinct");
    assert.equal(item.fix, fix);
    return { ...save, fix };
  });
  assert.equal(pass, 2);
  assert.equal(result.state, "saved");
  assert.equal(inspect().rows[0].state, "saved");
});

test("a second open window may dismiss the draft while the first editor is idle", async (t) => {
  const { request, open, run, save, inspect, stored } = await proposed(t);
  let gate = 0;
  const result = await run(
    request,
    async () => {
      assert.equal(
        (await run(open, () => ({ action: "dismiss" }))).state,
        "dismissed",
      );
      return save;
    },
    () => !!++gate,
  );
  assert.equal(result.state, "stale");
  assert.equal(gate, 0);
  assert.equal(inspect().rows[0].state, "dismissed");
  assert.equal(stored().installed, false);
});

test("denial at the gate rolls back and a committed decision with a lost reply cannot replay", async (t) => {
  const {
    run,
    request,
    save,
    repo,
    home,
    inspect,
    stored,
    selected,
    init,
    directory,
  } = await proposed(t);
  for (const decision of [{ action: "dismiss" }, save]) {
    assert.equal(
      (
        await run(
          request,
          () => decision,
          () => false,
        )
      ).state,
      "cancelled",
    );
    assert.equal(inspect().rows[0].state, "draft");
    assert.equal(stored().installed, false);
  }
  const original = DatabaseSync.prototype.exec;
  let accepted = false;
  const lost = t.mock.method(
    DatabaseSync.prototype,
    "exec",
    function (this: DatabaseSync, sql: string) {
      original.call(this, sql);
      if (
        accepted &&
        sql === "COMMIT" &&
        this.location() === join(home, repo.project + ".sqlite")
      )
        throw Error("Lost reply");
    },
  );
  let inspection: string | undefined;
  const outcome = await run(
    request,
    (item) => {
      inspection = item.savePair;
      return save;
    },
    () => (accepted = true),
  );
  lost.mock.restore();
  assert.equal(outcome.state, "uncertain");
  assert.equal((await run(request, () => save)).state, "stale");
  assert.equal(inspect().rows[0].state, "saved");
  assert.ok(inspection);
  const refresh = { action: "unassignedList", page: 0 };
  const empty = await run(refresh);
  assert.equal(empty.state, "list");
  assert.deepEqual(await run({ ...refresh, inspection: "queue" }), {
    ...empty,
    inspected: true,
  });
  const other = init("Reports");
  configure(home, other);
  for (const selection of [
    { ...selected, checkout: other.root },
    { ...selected, source: home + "-missing" },
  ]) {
    assert.deepEqual(
      await run({ ...refresh, ...selection, inspection }),
      empty,
    );
  }
  const main = join(home, repo.project + ".sqlite");
  const originalMain = main + ".held";
  renameSync(main, originalMain);
  try {
    copyFileSync(originalMain, main);
    assert.deepEqual(await run({ ...refresh, ...selected, inspection }), empty);
  } finally {
    renameSync(originalMain, main);
  }
  const queue = queueFile(directory).file;
  for (const file of [main, queue]) {
    const held = file + ".held";
    renameSync(file, held);
    try {
      assert.deepEqual(
        await run({ ...refresh, ...selected, inspection }),
        file === queue ? { state: "unavailable" } : empty,
      );
    } finally {
      renameSync(held, file);
    }
  }
  assert.deepEqual(await run({ ...refresh, ...selected, inspection }), {
    ...empty,
    inspected: true,
  });
  const saved = await reviewOnMac({
    ...selected,
    action: "list",
    kind: "saved",
    page: 0,
  });
  assert.equal(saved.data?.value.items.length, 1);
});

test("a newer revision before opening is visible and another change during editing invalidates Save", async (t) => {
  const { repo, home, git, run, save, request, inspect, selected } =
    await proposed(t);
  access(home, repo.project, ({ db }) => initializeInbox(db));
  const listed = await reviewOnMac({
    ...selected,
    action: "list",
    kind: "pending",
    page: 0,
  });
  assert.ok(listed.data);
  const pinned = { ...request, checkoutId: listed.data.checkoutId };
  const advance = () =>
    git("-C", repo.root, "commit", "--allow-empty", "-m", "Update the example");
  advance();
  const result = await run(pinned, (item) => {
    assert.equal(item.canSave, true);
    assert.equal(item.sameRevision, false);
    advance();
    return save;
  });
  assert.equal(result.state, "stale");
  assert.equal(inspect().rows[0].state, "draft");
  const saved = () =>
    read(home, repo.project, ({ db }) =>
      db.prepare("SELECT * FROM lesson_saved").all(),
    );
  assert.deepEqual(saved(), []);
  assert.equal((await run(pinned, () => save)).state, "saved");
  assert.equal(saved().length, 1);
});

for (const change of ["expiry", "revision", "queue replacement"]) {
  test(`a late ${change} after retirement rolls back the marker and first save`, async (t) => {
    const { repo, home, git, run, save, request, inspect, time, directory } =
      await proposed(t);
    const before = inspect().rows;
    const main = join(home, repo.project + ".sqlite");
    const queue = queueFile(directory).file;
    const held = queue + ".held";
    const exec = DatabaseSync.prototype.exec;
    let accepted = 0;
    let precommit = 0;
    let commitAttempts = 0;
    const transactions = new WeakSet<DatabaseSync>();
    const injection = t.mock.method(
      DatabaseSync.prototype,
      "exec",
      function (this: DatabaseSync, sql: string) {
        if (this.location() === main) {
          if (sql === "PRAGMA busy_timeout=500") {
            precommit++;
            transactions.add(this);
            assert.equal(
              this.prepare("SELECT state FROM queue.desktop_drafts").get()
                ?.state,
              "saved",
            );
            if (change === "expiry")
              time.now = Number(before[0].created) + 30 * 86400_000;
            else if (change === "revision")
              git(
                "-C",
                repo.root,
                "commit",
                "--allow-empty",
                "-qm",
                "Advance before commit",
              );
            else {
              renameSync(queue, held);
              copyFileSync(held, queue);
            }
          }
          if (sql === "COMMIT" && transactions.has(this)) commitAttempts++;
        }
        exec.call(this, sql);
      },
    );
    try {
      const result = await run(
        request,
        () => save,
        () => ++accepted === 1,
      );
      assert.equal(
        result.state,
        change === "queue replacement" ? "unavailable" : "stale",
      );
    } finally {
      injection.mock.restore();
      if (existsSync(held)) renameSync(held, queue);
    }
    assert.equal(precommit, 1);
    assert.equal(accepted, 1);
    assert.equal(commitAttempts, 0);
    assert.deepEqual(inspect().rows, before);
    read(home, repo.project, ({ db }) => {
      assert.equal(db.prepare("PRAGMA user_version").get()?.user_version, 5);
      assert.equal(
        db
          .prepare("SELECT 1 FROM sqlite_schema WHERE name='lesson_saved'")
          .get(),
        undefined,
      );
    });
  });
}
