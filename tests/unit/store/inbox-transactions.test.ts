import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { join } from "node:path";
import { DatabaseSync, StatementSync } from "node:sqlite";
import { test, type TestContext } from "node:test";
import { Worker } from "node:worker_threads";
import {
  decideLesson,
  type LessonChoice,
} from "../../../server/lessons/inbox/decide.ts";
import { reviewPage } from "../../../server/lessons/inbox/review.ts";
import { storeFile } from "../../../server/store/file.ts";
import { dismissProposal } from "../../../server/lessons/inbox/dismiss.ts";
import { submitProposal } from "../../../server/lessons/inbox/submit.ts";
import { access } from "../../../server/store/access.ts";
import { hasInbox } from "../../../server/store/inbox.ts";
import { initializeProofs } from "../../../server/store/proof.ts";
import { read } from "../../../server/store/read.ts";
import { initializeShares } from "../../../server/store/sharing.ts";
import { inboxFixture } from "../lessons/inbox/fixture.ts";

function setup(t: TestContext, version = 5) {
  const p = inboxFixture(t);
  const {
    home,
    repo: { project },
  } = p;
  if (version > 5)
    access(home, project, ({ db }) => {
      initializeProofs(db);
      if (version === 7) initializeShares(db);
    });
  const snapshot = () =>
    read(home, project, ({ db }) => ({
      version: db.prepare("PRAGMA user_version").get()?.user_version,
      catalog: db
        .prepare(
          "SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name",
        )
        .all(),
      writers: hasInbox(db)
        ? db.prepare("SELECT * FROM proposal_writers ORDER BY serial").all()
        : [],
      pending: hasInbox(db)
        ? db.prepare("SELECT * FROM lesson_pending ORDER BY token").all()
        : [],
      saved: hasInbox(db)
        ? db.prepare("SELECT * FROM lesson_saved ORDER BY id").all()
        : [],
      sentinel: !!db
        .prepare("SELECT 1 FROM deliveries WHERE key='sentinel'")
        .get(),
      markers: hasInbox(db)
        ? db
            .prepare("SELECT * FROM lesson_dismissals ORDER BY duplicate_key")
            .all()
        : [],
    }));
  const before = snapshot();
  assert.equal(before.version, version);
  return { ...p, snapshot, before };
}

// Interrupt only after SQLite has performed the real write. The operation
// savepoint must undo it, including any earlier schema and roster changes.
function interruptWrite<T>(t: TestContext, prefix: string, operation: () => T) {
  const run = StatementSync.prototype.run;
  let interrupted = false;
  const mock = t.mock.method(
    StatementSync.prototype,
    "run",
    function (this: StatementSync, ...args: unknown[]) {
      const result = Reflect.apply(run, this, args);
      if (this.sourceSQL.startsWith(prefix)) {
        interrupted = true;
        throw Error("Interrupted write");
      }
      return result;
    },
  );
  try {
    const result = operation();
    assert.ok(interrupted);
    return result;
  } finally {
    mock.mock.restore();
  }
}

test("first use reads current approvals under the write reservation", (t) => {
  const { origin, raw, host, before, snapshot } = setup(t);
  const { home, project, epoch } = origin;
  const other = new DatabaseSync(join(home, project + ".sqlite"), {
    timeout: 0,
  });
  t.after(() => other.close());
  other.exec("BEGIN IMMEDIATE; ROLLBACK");
  const rotated = { ...host.initial()!.writers[0], stamp: randomUUID() };
  const writers = [rotated, { ...rotated, agent: "grok", stamp: randomUUID() }];
  const contention: number[] = [];
  function initial() {
    try {
      other.exec("BEGIN IMMEDIATE; ROLLBACK");
    } catch (error) {
      contention.push((error as { errcode: number }).errcode);
    }
    return { home, project, epoch, writers };
  }
  assert.equal(
    submitProposal(origin, raw, { ...host, initial }),
    "unavailable",
  );
  assert.deepEqual(contention, [5]);
  assert.deepEqual(snapshot(), before);
  const current = { ...origin, stamp: rotated.stamp };
  assert.equal(
    submitProposal(current, raw, { current: () => current, initial }),
    "accepted",
  );
  assert.deepEqual(contention, [5, 5]);
  const committed = snapshot();
  assert.equal(committed.version, 8);
  assert.deepEqual(
    committed.writers.map((row) => ({ ...row })),
    writers.map((w, i) => ({ ...w, epoch, serial: i + 1 })),
  );
  assert.deepEqual(
    committed.pending.map((row) => row.writer_stamp),
    [rotated.stamp],
  );
});

test("concurrent first submissions install once and retain a single copy", async (t) => {
  const { origin, raw, host, snapshot } = setup(t);
  const barrier = new SharedArrayBuffer(8);
  const workers = [0, 1].map(
    () =>
      new Worker(new URL("./inbox-transaction-worker.ts", import.meta.url), {
        workerData: { origin, raw, roster: host.initial(), barrier },
      }),
  );
  try {
    const results = await Promise.all(
      workers.map((worker) => once(worker, "message")),
    );
    assert.ok(results.some(([status]) => status === "accepted"));
    for (const [status] of results) {
      if (status === "unavailable")
        assert.equal(submitProposal(origin, raw, host), "accepted");
      else assert.equal(status, "accepted");
    }
    assert.equal(Atomics.load(new Int32Array(barrier), 1), 1);
    const after = snapshot();
    assert.equal(after.version, 8);
    assert.equal(after.writers.length, 1);
    assert.equal(after.pending.length, 1);
    assert.equal(after.pending[0].writer_stamp, origin.stamp);
  } finally {
    await Promise.all(workers.map((worker) => worker.terminate()));
  }
});

for (const version of [5, 6, 7]) {
  test(`refused and interrupted proposals leave layout ${version} intact`, (t) => {
    const { origin, raw, host, before, snapshot } = setup(t, version);
    const submit = () => submitProposal(origin, raw, host);
    assert.equal(
      submitProposal({ ...origin, stamp: randomUUID() }, raw, host),
      "unavailable",
    );
    assert.deepEqual(snapshot(), before);
    assert.equal(
      submitProposal(origin, { ...raw, fix: "" }, host),
      "unavailable",
    );
    assert.deepEqual(snapshot(), before);
    assert.equal(
      interruptWrite(t, "INSERT INTO lesson_pending", submit),
      "unavailable",
    );
    assert.deepEqual(snapshot(), before);
    assert.equal(submit(), "accepted");
    const installed = snapshot();
    assert.equal(installed.version, version + 3);
    assert.equal(submit(), "accepted");
    assert.deepEqual(snapshot(), installed);
    assert.ok(dismissProposal(origin, String(installed.pending[0].token)));
    const dismissed = snapshot();
    assert.equal(dismissed.pending.length, 0);
    assert.equal(dismissed.markers.length, 1);
    assert.equal(submit(), "accepted");
    assert.deepEqual(snapshot(), dismissed);
  });
}

test("maintenance commits while an interrupted dismissal restores live rows", (t) => {
  const { origin, raw, host, snapshot } = setup(t);
  assert.equal(submitProposal(origin, raw, host), "accepted");
  const live = snapshot();
  const token = String(live.pending[0].token);
  assert.equal(
    submitProposal(origin, { ...raw, problem: "Skipped a final batch" }, host),
    "accepted",
  );
  access(origin.home, origin.project, ({ db }) => {
    assert.equal(
      db
        .prepare("UPDATE lesson_pending SET created=1 WHERE token<>?")
        .run(token).changes,
      1,
    );
  });
  assert.equal(snapshot().pending.length, 2);
  const dismiss = () => dismissProposal(origin, token);
  assert.equal(
    interruptWrite(t, "INSERT INTO lesson_dismissals", dismiss),
    false,
  );
  assert.deepEqual(snapshot(), live);
  assert.ok(dismiss());
});

test("a reader blocking final commit prevents success and partial writes", (t) => {
  const { origin, raw, host, before, snapshot } = setup(t);
  const exec = DatabaseSync.prototype.exec;
  const commits = t.mock.method(
    DatabaseSync.prototype,
    "exec",
    function (this: DatabaseSync, sql: string) {
      if (sql === "RELEASE operation; COMMIT")
        exec.call(this, "PRAGMA busy_timeout=0");
      return exec.call(this, sql);
    },
  );
  const blocked = <T>(operation: () => T) =>
    read(origin.home, origin.project, operation);
  const submit = () => submitProposal(origin, raw, host);
  assert.equal(blocked(submit), "unavailable");
  assert.deepEqual(snapshot(), before);
  assert.equal(submit(), "accepted");
  const live = snapshot();
  const dismiss = () => dismissProposal(origin, String(live.pending[0].token));
  assert.equal(blocked(dismiss), false);
  assert.deepEqual(snapshot(), live);
  const failures = commits.mock.calls.filter((c) => c.error);
  assert.deepEqual(
    failures.map((c) => [
      c.arguments[0],
      (c.error as { errcode: number }).errcode,
    ]),
    [
      ["RELEASE operation; COMMIT", 5],
      ["RELEASE operation; COMMIT", 5],
    ],
  );
  assert.ok(dismiss());
});

function review(t: TestContext) {
  const fixture = setup(t);
  const { origin, host, raw } = fixture;
  const { home, project, revision } = origin;
  assert.equal(submitProposal(origin, raw, host), "accepted");
  const { verify } = storeFile(home, project, false);
  const item = (kind: "pending" | "saved") =>
    read(
      home,
      project,
      (s) => reviewPage(s, origin, revision, kind, 0).items[0],
    );
  const { ref, problem, fix, check } = item("pending");
  const save: LessonChoice = { action: "save", problem, fix, check };
  const decide = (choice: LessonChoice, reference = ref) =>
    access(
      home,
      project,
      (s) => {
        s.db.exec("PRAGMA busy_timeout=0");
        return decideLesson(
          s,
          origin,
          revision,
          choice.action === "forget" ? "saved" : "pending",
          0,
          reference,
          choice,
        );
      },
      false,
      Date.now(),
      verify,
    );
  return { ...fixture, item, ref, save, decide };
}

test("competing Save and Dismiss clicks consume one group exactly once", async (t) => {
  const { origin, ref, save, snapshot } = review(t);
  const barrier = new SharedArrayBuffer(8);
  const workers = [save, { action: "dismiss" }].map(
    (choice) =>
      new Worker(new URL("./inbox-transaction-worker.ts", import.meta.url), {
        workerData: { origin, choice, ref, barrier },
      }),
  );
  try {
    const results = await Promise.all(
      workers.map((worker) => once(worker, "message")),
    );
    const [saved, dismissed] = results.map(([status]) => status);
    assert.deepEqual([saved, dismissed].sort(), ["done", "stale"]);
    const after = snapshot();
    assert.equal(after.pending.length, 0);
    assert.equal(after.saved.length, Number(saved === "done"));
    assert.equal(after.markers.length, Number(dismissed === "done"));
  } finally {
    await Promise.all(workers.map((worker) => worker.terminate()));
  }
});

for (const prefix of [
  "INSERT INTO lesson_saved",
  "DELETE FROM lesson_pending WHERE duplicate_key",
  "DELETE FROM lesson_saved",
]) {
  test(
    "interruption after " +
      prefix +
      " preserves maintenance but a blocked commit preserves neither change",
    (t) => {
      const { snapshot, origin, item, save, decide } = review(t);
      const { home, project } = origin;
      const forget = prefix === "DELETE FROM lesson_saved";
      if (forget) assert.equal(decide(save), "done");
      const reference = item(forget ? "saved" : "pending").ref;
      const operation = () =>
        decide(forget ? { action: "forget" } : save, reference);
      const before = snapshot();
      access(home, project, ({ db }) =>
        db.exec("INSERT INTO deliveries VALUES('sentinel',1)"),
      );
      const expired = snapshot();
      assert.ok(expired.sentinel);
      assert.throws(() => read(home, project, operation), { errcode: 5 });
      assert.deepEqual(snapshot(), expired);
      interruptWrite(t, prefix, () =>
        assert.throws(operation, /Interrupted write/),
      );
      assert.deepEqual(snapshot(), before);
      assert.equal(operation(), "done");
      const after = snapshot();
      assert.equal(after.saved.length, forget ? 0 : 1);
      assert.deepEqual(after.pending, []);
      assert.deepEqual(after.markers, []);
    },
  );
}

test("a lost acknowledgment after commit leaves one save and no automatic retry", (t) => {
  const { snapshot, save, decide } = review(t);
  const exec = DatabaseSync.prototype.exec;
  let commits = 0;
  const lost = t.mock.method(
    DatabaseSync.prototype,
    "exec",
    function (this: DatabaseSync, sql: string) {
      exec.call(this, sql);
      if (sql === "RELEASE operation; COMMIT") {
        commits++;
        throw Error("Acknowledgment lost");
      }
    },
  );
  assert.throws(() => decide(save), /Acknowledgment lost/);
  lost.mock.restore();
  assert.equal(commits, 1);
  const after = snapshot();
  assert.equal(after.saved.length, 1);
  assert.deepEqual(after.pending, []);
  assert.deepEqual(after.markers, []);
});
