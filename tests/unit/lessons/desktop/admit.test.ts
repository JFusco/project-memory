import assert from "node:assert/strict";
import child from "node:child_process";
import { readFileSync, renameSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { join } from "node:path";
import { test } from "node:test";
import { storeFile } from "../../../../server/store/file.ts";
import { staging, yes } from "./fixture.ts";

test("a private draft survives a new connection without touching the project or storing the conversation", (t) => {
  const {
    home,
    repo,
    decide,
    card,
    sender,
    inspect,
    preview,
    stored,
    git,
    time,
  } = staging(t);
  const file = storeFile(home, repo.project, false).file;
  const before = readFileSync(file);
  const unapproved = sender();
  assert.equal(preview().state, "off");
  assert.equal(decide("enable").state, "enabled");
  unapproved();
  assert.equal(inspect().rows.length, 0);
  assert.equal(sender()(), undefined);
  const [first] = inspect().rows;
  assert.equal(first.fix, card.fix);
  assert.equal(first.state, "draft");
  assert.equal(first.revision, repo.revision);
  assert.equal(first.created, time.now);
  assert.deepEqual(
    Object.keys(first).sort(),
    [
      "ref",
      "stamp",
      "created",
      "fingerprint",
      "state",
      "revision",
      "version",
      "operation",
      "symptom",
      "problem",
      "fix",
      "check",
    ].sort(),
  );
  git("-C", repo.root, "commit", "--allow-empty", "-qm", "advance");
  time.now += 1000;
  sender()({ ...card, fix: "   " + card.fix.toUpperCase() });
  assert.deepEqual(inspect().rows, [first]);
  assert.deepEqual(
    inspect().rate.map((r) => r.at),
    [first.created, time.now],
  );
  assert.equal(stored().installed, false);
  assert.deepEqual(readFileSync(file), before);
});

test("one connection can route only to the pre-approved checkout generations", (t) => {
  const first = staging(t),
    second = staging(t);
  const { card, decide, inspect, sender, repo } = first;
  decide("enable");
  const early = sender();
  decide("enable", second.subject);
  early(card, second.repo.root);
  assert.equal(inspect().rows.length, 0);
  const send = sender();
  send(card, join(repo.root, "missing"));
  send(card, repo.root + "/.");
  send(card, repo.root);
  send(card, second.repo.root);
  const { rows, grants } = inspect();
  assert.equal(rows.length, 2);
  for (const grant of grants)
    assert.equal(rows.filter((r) => r.stamp === grant.stamp).length, 1);
  assert.notEqual(rows[0].fingerprint, rows[1].fingerprint);
});

test("stale helpers refuse their queue binding before resolving the checkout", (t) => {
  const { decide, subject, sender, time, inspect } = staging(t);
  const { stamp } = decide("enable").entries[0];

  function refused(send: ReturnType<typeof sender>) {
    const before = inspect();
    const git = t.mock.method(child, "execFileSync");
    syncBuiltinESMExports();
    try {
      send();
      assert.equal(git.mock.callCount(), 0);
    } finally {
      t.mock.restoreAll();
      syncBuiltinESMExports();
    }
    assert.deepEqual(inspect(), before);
  }

  const old = sender();
  const next = { ...subject, build: "a".repeat(64) };
  decide("requalify", next);
  refused(old);
  const beforeReset = sender(next.build);
  time.now--;
  decide("reset", {});
  refused(beforeReset);
  const beforeRevoke = sender(next.build);
  decide("revoke", {}, stamp);
  refused(beforeRevoke);
  decide("enable", next);
  sender(next.build)();
  assert.equal(inspect().rows.length, 1);
});

test("rejected fields, lost authority and expired tickets never reach storage", (t) => {
  const { card, repo, decide, inspect, sender } = staging(t);
  decide("enable");
  const send = sender();
  for (const raw of [
    null,
    { ...card, version: 1 },
    { ...card, thread_id: "other" },
    { ...card, claim: "verified" },
    { ...card, problem: "unknown" },
    { ...card, check: "not checked" },
    { ...card, fix: card.problem },
    { ...card, fix: "console.log(42)" },
    { ...card, fix: "Use /private/file" },
    { ...card, fix: "Use\u200b zero width" },
    { ...card, fix: "x".repeat(241) },
    { ...card, fix: "Bearer abc123" },
    { ...card, check: "user: transcript" },
    { ...card, problem: "FIND-001 omitted the final batch" },
    { ...card, fix: "Followed every continuation marker for FIND-001" },
    { ...card, check: "Verified the batch count in CHECK-0-1" },
    {
      ...card,
      get problem() {
        throw Error("unexpected getter");
      },
    },
  ])
    send(raw);
  send(card, repo.root, () => false);
  send(card, repo.root, yes, () => false);
  let live = true;
  send(
    card,
    repo.root,
    () => live,
    () => {
      live = false;
      return true;
    },
  );
  send(card, repo.root, yes, yes, performance.now() - 1);
  assert.deepEqual(inspect().rows, []);
  assert.deepEqual(inspect().rate, []);
  send();
  assert.equal(inspect().rows.length, 1);
});

test("timestamped error logs in any prose field never enter the private queue", (t) => {
  const { card, decide, inspect, sender } = staging(t);
  decide("enable");
  const send = sender();
  for (const field of ["problem", "fix", "check"]) {
    send({
      ...card,
      [field]: "2026-12-23T12:34:56Z ERROR: import stopped at batch 7",
    });
    assert.deepEqual(inspect().rows, []);
    assert.deepEqual(inspect().rate, []);
  }
  for (const line of [
    "2026-12-23 12:34:56 ERROR import stopped at batch 7",
    "2026-12-23 12:34:56,789 ERROR import stopped at batch 7",
    "2026-12-23T12:34:56Z WARN import stopped at batch 7",
    "2026-12-23T12:34:56.123+01:00 [WARNING] batch import was slow",
    "[2026-12-23 12:34:56] [Info] batch import started",
    "[2026-12-23 12:34:56][ERROR] import stopped at batch 7",
    "2026-12-23 12:34:56 +0100 ERROR import stopped at batch 7",
    "2026-12-23T12:34:56.123-0500   debug   opened a batch",
    "2026-12-23 12:34:56 FATAL import stopped at batch 7",
  ]) {
    send({ ...card, problem: line });
    assert.deepEqual(inspect().rows, []);
    assert.deepEqual(inspect().rate, []);
  }
  const problem =
    "The importer reported an error: processing stopped at batch 7";
  send({ ...card, problem });
  assert.equal(inspect().rows.length, 1);
  assert.equal(inspect().rows[0].problem, problem);
  assert.equal(inspect().rate.length, 1);
});

test("clock rollback during final sender validation aborts the draft and rate update", (t) => {
  const { time, card, repo, decide, sender, inspect } = staging(t);
  decide("enable");
  const send = sender();
  const before = inspect();
  let reserved = false;
  let checks = 0;
  send(
    card,
    repo.root,
    () => {
      if (reserved) time.now += ++checks === 1 ? 500 : -1;
      return true;
    },
    () => {
      reserved = true;
      return true;
    },
  );
  assert.equal(checks, 2);
  assert.deepEqual(inspect(), before);
  send();
  const after = inspect();
  assert.equal(after.rows.length, 1);
  assert.equal(after.rows[0].created, time.now);
  assert.deepEqual(
    after.rate.map((r) => r.at),
    [time.now],
  );
});

test("clock advancement during the final live check persists across accesses", (t) => {
  const { time, card, repo, decide, sender, inspect, preview } = staging(t);
  decide("enable");
  const send = sender();
  const at = time.now;
  let reserved = false;
  let checks = 0;
  send(
    card,
    repo.root,
    () => {
      if (reserved && ++checks === 2) time.now += 500;
      return true;
    },
    () => {
      reserved = true;
      return true;
    },
  );
  assert.equal(checks, 2);
  const before = inspect();
  assert.equal(before.rows.length, 1);
  assert.equal(before.rows[0].created, at);
  assert.equal(before.rate[0].at, at);

  time.now--;
  assert.equal(preview().clockBlocked, true);
  const other = { ...card, problem: "Only the second batch was returned" };
  send(other);
  sender()(other);
  assert.deepEqual(inspect(), before);

  time.now++;
  assert.equal(preview().clockBlocked, false);
  send(other);
  assert.equal(inspect().rows.length, 2);
  assert.equal(inspect().rate.length, 2);
});

for (const jumpAt of [1, 2]) {
  test(
    "the " +
      (jumpAt === 1 ? "first" : "final") +
      " live check applies the inclusive draft expiry cutoff",
    (t) => {
      const { time, card, repo, decide, sender, inspect, preview } = staging(t);
      decide("enable");
      const send = sender();
      send();
      assert.equal(inspect().rows.length, 1);
      assert.equal(inspect().rate.length, 1);
      const other = { ...card, problem: "Only the second batch was returned" };
      let reserved = false;
      let checks = 0;
      send(
        other,
        repo.root,
        () => {
          if (reserved && ++checks === jumpAt) time.now += 30 * 86400000;
          return true;
        },
        () => {
          reserved = true;
          return true;
        },
      );
      assert.equal(checks, 2);
      assert.deepEqual(inspect().rows, []);
      assert.deepEqual(inspect().rate, []);
      time.now--;
      assert.equal(preview().clockBlocked, true);
      send(other);
      sender()(other);
      assert.deepEqual(inspect().rows, []);
      assert.deepEqual(inspect().rate, []);
      time.now++;
      send();
      assert.equal(inspect().rows.length, 1);
      assert.equal(inspect().rows[0].created, time.now);
    },
  );
}

test("a connected sender expires private content even when the checkout is missing", (t) => {
  const { time, card, repo, decide, sender, inspect } = staging(t);
  decide("enable");
  const send = sender();
  send();
  const before = inspect();
  assert.equal(before.rows.length, 1);
  assert.deepEqual(
    before.rate.map((r) => r.at),
    [time.now],
  );

  time.now += 30 * 86400000;
  const other = { ...card, problem: "Only the second batch was returned" };
  const moved = repo.root + "-old";
  renameSync(repo.root, moved);
  try {
    send(other);
    assert.deepEqual(inspect(), { ...before, rows: [], rate: [] });
  } finally {
    renameSync(moved, repo.root);
  }
  send(other);
  assert.equal(inspect().rows.length, 1);
  assert.equal(inspect().rows[0].created, time.now);
});

test("hourly limits survive restart without refreshing the first draft's age", (t) => {
  const { time, card, decide, sender, inspect, preview } = staging(t);
  const at = time.now;
  decide("enable");
  for (let i = 0; i < 5; i++)
    sender()({ ...card, problem: "Skipped a batch numbered " + i });
  assert.equal(inspect().rows.length, 4);
  assert.equal(preview().capacity, "rate");
  time.now = at + 3599999;
  sender()();
  assert.equal(inspect().rows.length, 4);
  time.now++;
  sender()();
  assert.equal(inspect().rows.length, 5);
  assert.equal(inspect().rate.length, 1);
  time.now = at + 30 * 86400000 - 1;
  preview();
  assert.equal(inspect().rows.length, 5);
  time.now++;
  preview();
  assert.deepEqual(
    inspect().rows.map((r) => r.created),
    [at + 3600000],
  );
});
