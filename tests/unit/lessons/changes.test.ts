import assert from "node:assert/strict";
import { test } from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { dashboard } from "../../../server/viewer/dashboard.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { proofFixture, rule } from "./proof.ts";
import { layout, sharing } from "./sharing/fixture.ts";
import { approveShare } from "../../../server/lessons/sharing/review.ts";

function sample(p: ReturnType<typeof proofFixture>) {
  const bytes = () =>
    readdirSync(p.home)
      .sort()
      .map((name) => [name, readFileSync(join(p.home, name))]);
  return (
    sampledAt: number,
    since: number | undefined,
    newReports: number | null,
    newChecks: number | null,
    disputedTotal = 0,
  ) => {
    const before = bytes();
    const reply = dashboard(
      {
        action: "lessonChangesV1",
        source: p.home,
        checkout: p.repo.root,
        ...(since === undefined ? {} : { since }),
      },
      sampledAt,
    );
    assert.deepEqual(bytes(), before);
    assert.deepEqual(reply, {
      ok: true,
      summary: { sampledAt, newReports, newChecks, disputedTotal },
    });
  };
}

test("a baseline on v5 stays read-only, then the first v6 proof counts exactly once", (t) => {
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  const p = proofFixture(t);
  const read = sample(p);
  read(now, undefined, null, null);
  now++;
  assert.equal(p.submit(), "candidate");
  read(now, now - 1, 1, 0);
  assert.equal(p.store(layout), 5);
  now++;
  assert.equal(p.verify(), "verified");
  read(now, now - 1, 0, 1);
  assert.equal(p.store(layout), 6);
  read(now + 1, now, 0, 0);
  read(now, now, null, null);
  read(now - 1, now, null, null);
  read(now + 1, now - 5002, null, null);
  now += 2;
  assert.equal(
    p.verify({
      ...rule,
      measure: (target) => ({ target, expected: 5, before: 3, after: 2 }),
    }),
    "disputed",
  );
  read(now, now - 1, 0, 0, 1);
  read(now, undefined, null, null, 1);
  const expiry = now - 3 + 30 * 86400000;
  read(expiry - 1, now, 0, 0, 1);
  read(expiry, now, 0, 0, 0);
  p.at(expiry, (s) => assert.equal(p.count(s), 0));
  read(expiry + 1, now, 0, 0, 0);
});

test("a replaced proof disputed before the next sample counts once", (t) => {
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  const p = proofFixture(t);
  const read = sample(p);
  assert.equal(p.submit(), "candidate");
  now++;
  assert.equal(p.verify(), "verified");
  const since = now;
  read(since, undefined, null, null);
  now++;
  const updated = { ...rule, revision: 2 };
  assert.equal(p.verify(updated), "verified");
  now++;
  assert.equal(
    p.verify({
      ...updated,
      measure: (target) => ({ target, expected: 5, before: 3, after: 2 }),
    }),
    "disputed",
  );
  read(now, since, 0, 1, 1);
  read(now + 1, now, 0, 0, 1);
});

test("v7 counts proof comparisons separately from approvals and refuses invalid chronology", (t) => {
  const now = Date.now();
  t.mock.method(Date, "now", () => now);
  const { a, p } = sharing(t);
  assert(approveShare(p, () => true));
  const read = sample(a);
  read(now, now - 2, 1, 1);
  for (const checked of [now - 1, now + 1]) {
    a.store(({ db }) =>
      db.prepare("UPDATE lesson_proofs SET checked=?").run(checked),
    );
    read(now, now - 2, 1, 0);
  }
  assert.equal(a.store(layout), 7);
  a.store(({ db }) => db.prepare("UPDATE sessions SET tree='other'").run());
  read(now, now - 2, 0, 0);
});

test("a reopened policy establishes a baseline when consent changed at the prior sample", (t) => {
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  const p = proofFixture(t);
  const read = sample(p);
  read(now, undefined, null, null);
  p.store((s) => {
    setLearning(s, p.repo.project, false);
    setLearning(s, p.repo.project, true);
  });
  now++;
  read(now, now - 1, null, null);
  read(now + 1, now, 0, 0);
});

test("a new report survives the expiry of a different one between polls", (t) => {
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  const p = proofFixture(t);
  const read = sample(p);
  assert.equal(p.submit(), "candidate");
  const expiry = now + 30 * 86400000;
  read(expiry - 1, now, 0, 0);
  now = expiry;
  p.store((s) => assert.equal(p.count(s), 0));
  assert.equal(p.verifyAnother(rule, "Next batch"), "verified");
  read(expiry, expiry - 1, 1, 1);
});
