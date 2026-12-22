import { test } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { mkdirSync, renameSync } from "node:fs";
import { proofFixture, rule } from "../lessons/proof.ts";
import { dashboard } from "../../../server/viewer/dashboard.ts";
import { monitorScope, sampleLessons } from "../../../server/viewer/monitor.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { configure } from "../../../server/projects/configure.ts";

for (const replace of ["checkout", "source"]) {
  test(
    "old builds and replaced " +
      replace +
      " keep both Activity requests independent",
    (t) => {
      const p = proofFixture(t);
      const checkout = p.repo.root,
        source = p.home;
      const previousHome = process.env.HOME;
      process.env.HOME = p.root;
      t.after(() => {
        if (previousHome === undefined) delete process.env.HOME;
        else process.env.HOME = previousHome;
      });
      const home = join(
        p.root,
        "Library",
        "Application Support",
        "Project Memory",
      );
      mkdirSync(dirname(home), { recursive: true });
      configure(home, p.repo, true);
      const pin = { source, scope: monitorScope(checkout, source) };
      const activity = ["clientActivity", "daily"].map((action) => ({
        action,
        checkout,
        source: "default",
      }));
      function poll(supported: boolean, approved: boolean, expected: boolean) {
        const calls: unknown[] = [];
        const run: typeof dashboard = (q) => {
          calls.push(q);
          return { ok: false, state: "unsupported" };
        };
        for (const q of activity) {
          const reply = dashboard(q);
          assert(reply.ok && reply.data);
          assert.deepEqual(Object.keys(reply).sort(), ["data", "ok"]);
          assert.deepEqual(Object.keys(reply.data).sort(), [
            "available",
            "checkoutId",
            "events",
            "revisionId",
            "stamp",
            "value",
          ]);
          assert.equal(reply.data.events, true);
          assert(Array.isArray(reply.data.value));
        }
        const sample = sampleLessons(
          run,
          checkout,
          supported,
          approved ? pin : undefined,
          { baseline: { sampledAt: 10, disputedTotal: 2 } },
        );
        assert.deepEqual(
          calls,
          expected
            ? [{ action: "lessonChangesV1", checkout, source, since: 10 }]
            : [],
        );
        assert.deepEqual(sample, {
          state: { unavailable: true },
          availability: "unavailable",
        });
      }
      poll(false, true, false);
      poll(true, false, false);
      poll(true, true, true);
      p.git("-C", checkout, "commit", "--allow-empty", "-qm", "Next");
      poll(true, true, true);
      const path = replace === "source" ? source : checkout;
      const old = join(p.root, "previous");
      renameSync(path, old);
      mkdirSync(path, { mode: 0o700 });
      // Preserve even the repository's original Git directory and commit.
      if (replace === "checkout")
        renameSync(join(old, ".git"), join(path, ".git"));
      poll(true, true, false);
    },
  );
}
test("a transient outage is reported once, expiry is quiet and lost consent clears history", (t) => {
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  const p = proofFixture(t);
  const pin = { source: p.home, scope: monitorScope(p.repo.root, p.home) };
  type State = ReturnType<typeof sampleLessons>["state"];
  let state: State = {};
  function poll(run: typeof dashboard = dashboard) {
    now++;
    const sample = sampleLessons(run, p.repo.root, true, pin, state);
    state = sample.state;
    return sample;
  }
  assert.deepEqual(poll(), {
    state: { baseline: { sampledAt: now, disputedTotal: 0 } },
  });
  assert.equal(poll().changes, undefined);
  const busy = () => ({ ok: false, state: "busy" }) as const;
  assert.equal(poll(busy).availability, "unavailable");
  assert.equal(poll(busy).availability, undefined);
  assert.equal(p.submit(), "candidate");
  assert.equal(p.verify(), "verified");
  const recovery = poll();
  assert.equal(recovery.availability, "recovered");
  assert.deepEqual(recovery.changes, { reports: 1, checks: 1, disputes: 0 });
  now++;
  assert.equal(
    p.verify({
      ...rule,
      measure: (target) => ({ target, before: 3, after: 3, expected: 5 }),
    }),
    "disputed",
  );
  assert.deepEqual(poll().changes, { reports: 0, checks: 0, disputes: 1 });
  assert.equal(poll().changes, undefined);
  now += 30 * 86400000;
  p.store((s) => assert.equal(p.count(s), 0));
  assert.deepEqual(poll(), {
    state: { baseline: { sampledAt: now, disputedTotal: 0 } },
  });
  p.store((s) => setLearning(s, p.repo.project, false));
  assert.deepEqual(poll(), {
    state: { unavailable: true },
    availability: "unavailable",
  });
  p.store((s) => setLearning(s, p.repo.project, true));
  assert.deepEqual(poll(), {
    state: { baseline: { sampledAt: now, disputedTotal: 0 } },
    availability: "recovered",
  });
});
