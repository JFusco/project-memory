import assert from "node:assert/strict";
import { on } from "node:events";
import { DatabaseSync } from "node:sqlite";
import { test, type TestContext } from "node:test";
import { Worker } from "node:worker_threads";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";
import { submitProposal } from "../../../server/lessons/inbox/submit.ts";
import { access } from "../../../server/store/access.ts";
import { storeFile } from "../../../server/store/file.ts";
import { read } from "../../../server/store/read.ts";
import { inboxFixture } from "../lessons/inbox/fixture.ts";

function reservation(t: TestContext) {
  const { home, origin, host, raw } = inboxFixture(t);
  const { project, root } = origin;
  assert.equal(submitProposal(origin, raw, host), "accepted");
  access(home, project, ({ db }) =>
    db.exec("INSERT INTO deliveries VALUES('expired',1)"),
  );
  const rows = () =>
    read(home, project, ({ db }) => ({
      ...db
        .prepare(
          `SELECT
      (SELECT count(*) FROM deliveries WHERE key='expired') expired,
      (SELECT count(*) FROM lesson_pending) pending,
      (SELECT count(*) FROM lesson_saved) saved,
      (SELECT count(*) FROM lesson_dismissals) dismissed`,
        )
        .get(),
    }));
  assert.deepEqual(rows(), { expired: 1, pending: 1, saved: 0, dismissed: 0 });
  const list = {
    action: "list",
    kind: "pending",
    page: 0,
    checkout: root,
    source: home,
  };
  return { home, project, rows, list };
}

for (const phase of ["waiting", "accepted"]) {
  test(
    "cancellation while the decision is " + phase + " has one atomic outcome",
    async (t) => {
      const { home, project, rows, list } = reservation(t);
      const { data } = await reviewOnMac(list);
      assert.ok(data);
      const { binding, checkoutId, revisionId, value } = data;
      const [{ ref, operation, symptom, problem, fix, check }] = value.items;
      const raw = {
        ...list,
        action: "open",
        binding,
        checkoutId,
        revisionId,
        ref,
      };
      const choice = {
        action: "save",
        operation,
        symptom,
        problem,
        fix,
        check,
      };
      const cancelled = new Int32Array(new SharedArrayBuffer(4));
      const barrier = new Int32Array(new SharedArrayBuffer(4));
      const lock = new DatabaseSync(storeFile(home, project, false).file);
      const worker = new Worker(
        new URL("./mac-review-reservation.ts", import.meta.url),
        {
          workerData: {
            raw,
            host: Buffer.alloc(32, 42),
            cancelled,
            deadline: performance.now() + 60000,
            phase,
            barrier,
          },
        },
      );
      const messages = on(worker, "message", {
        signal: AbortSignal.timeout(20000),
      });
      const next = async () => {
        const event = await messages.next();
        if (event.done) throw Error("Decision worker closed early");
        return event.value[0];
      };
      const waiting = phase === "waiting";
      try {
        const { nonce } = await next();
        assert.ok(nonce);
        if (waiting) lock.exec("BEGIN IMMEDIATE");
        worker.postMessage({ nonce, choice });
        assert.equal(await next(), waiting ? "blocked" : "before maintenance");
        // The controller may only cancel pending work. The barrier is test-only.
        const previous = Atomics.compareExchange(cancelled, 0, 0, 1);
        if (waiting) lock.exec("ROLLBACK");
        Atomics.store(barrier, 0, 1);
        Atomics.notify(barrier, 0);
        assert.equal(previous, waiting ? 0 : 2);
        assert.deepEqual(await next(), {
          result: { state: waiting ? "cancelled" : "saved" },
        });
        assert.deepEqual(
          await next(),
          waiting
            ? { maintenance: 0, commits: 0 }
            : { maintenance: 1, commits: 1 },
        );
        assert.equal(Atomics.load(cancelled, 0), waiting ? 1 : 2);
        assert.deepEqual(
          rows(),
          waiting
            ? { expired: 1, pending: 1, saved: 0, dismissed: 0 }
            : { expired: 0, pending: 0, saved: 1, dismissed: 0 },
        );
      } finally {
        lock.close();
        Atomics.store(barrier, 0, 1);
        Atomics.notify(barrier, 0);
        await messages.return?.();
        await worker.terminate();
      }
    },
  );
}

test("ordinary callers still commit expiry when their own operation rolls back", (t) => {
  const { home, project, rows } = reservation(t);
  assert.throws(
    () =>
      access(home, project, ({ db }) => {
        db.exec("DELETE FROM lesson_pending");
        throw Error("Interrupted operation");
      }),
    /Interrupted operation/,
  );
  assert.deepEqual(rows(), { expired: 0, pending: 1, saved: 0, dismissed: 0 });
});
