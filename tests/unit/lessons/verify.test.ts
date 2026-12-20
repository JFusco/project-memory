import assert from "node:assert/strict";
import { test } from "node:test";
import { proofFixture, rule, signal } from "./proof.ts";
import { example } from "./fixture.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { correct } from "../../../server/decisions/correct.ts";
import { forget } from "../../../server/retention/forget.ts";
import { disable } from "../../../server/projects/configure.ts";
import type { Store } from "../../../server/store/access.ts";
import type { Rule } from "../../../server/lessons/rule.ts";

const proofs = ({ db }: Store) =>
  db.prepare("SELECT count(*) AS n FROM lesson_proofs").get()?.n;
const layout = ({ db }: Store) =>
  db.prepare("PRAGMA user_version").get()?.user_version;

test("only an independent comparison of this retained claim upgrades a v5 store", (t) => {
  const p = proofFixture(t);
  assert.equal(p.verify(), undefined);
  assert.equal(p.submit(), "candidate");
  const initial = p.snapshot();
  const never = () => {
    throw Error("unexpected check");
  };
  for (const change of [
    { failed: "Other" },
    { resolution: "Other" },
    { reportedCheck: "Other" },
    { operation: "query" as const },
    { hint: "user@example.org" },
    { hint: example.failed },
    { revision: 0 },
  ])
    assert.equal(p.verify({ ...rule, measure: never, ...change }), undefined);
  assert.equal(
    p.verify({ ...rule, measure: never }, { ...example, verified: true }),
    undefined,
  );
  assert.equal(p.verify({ ...rule, measure: () => undefined }), undefined);
  assert.equal(
    p.verify({
      ...rule,
      measure: (target) => ({ target, before: 0, after: 1, expected: NaN }),
    }),
    undefined,
  );
  assert.equal(p.store(layout), 5);
  assert.equal(p.verify(), "verified");
  assert.equal(p.verify(), "verified");
  assert.equal(p.store(layout), 6);
  assert.equal(p.store(proofs), 1);
  assert.deepEqual(p.snapshot(), initial);
  const values = p.store((s) =>
    s.db.prepare("SELECT * FROM lesson_proofs").get()!,
  );
  assert.deepEqual(Object.keys(values).sort(), [
    "checked",
    "disputed",
    "method",
    "problem",
    "remedy",
    "source",
  ]);
  assert.equal(values.source, p.source);
  assert.equal(String(values.problem).length, 64);
  assert.equal(String(values.method).length, 64);
  p.store((s) => s.db.exec("DROP TRIGGER lesson_invalidated"));
  assert.throws(() => p.store(layout), /Incompatible/);
});

test("a fresh comparison refreshes the existing proof for a revised rule", (t) => {
  const p = proofFixture(t);
  p.submit();
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  assert.equal(p.verify(), "verified");
  const rows = () =>
    p.store((s) => s.db.prepare("SELECT * FROM lesson_proofs").all());
  const before = rows();
  now += 1000;
  assert.equal(p.verify(), "verified");
  assert.deepEqual(rows(), before);

  const updated = { ...rule, revision: 2 };
  assert.deepEqual(p.read(signal, [updated]).hints, []);
  assert.equal(p.verify(updated), "verified");
  const after = rows();
  assert.equal(after.length, 1);
  assert.equal(after[0].source, p.source);
  assert.equal(after[0].method, before[0].method);
  assert.notEqual(after[0].remedy, before[0].remedy);
  assert.equal(after[0].checked, now);
  assert.equal(after[0].disputed, 0);
  assert.deepEqual(p.read(signal, [updated]).hints, [updated.hint]);
  assert.deepEqual(p.read().hints, []);
});

test("a copied check or a result from another task cannot verify a claim", (t) => {
  const p = proofFixture(t),
    other = proofFixture(t);
  p.submit();
  other.submit();
  let old: ReturnType<Rule["measure"]>;
  p.verify({
    ...rule,
    measure(target) {
      assert.deepEqual(target, {
        project: p.repo.project,
        tree: p.repo.tree,
        root: p.repo.root,
        revision: p.repo.revision,
        checkpoint: p.source,
        task: p.context.task,
      });
      old = rule.measure(target);
      return undefined;
    },
  });
  for (const current of [p, other]) {
    assert.equal(current.verify({ ...rule, measure: () => old }), undefined);
    assert.equal(current.store(layout), 5);
  }
});

test("recheck authority and current revision after a measurement outside the lock", (t) => {
  for (const action of ["edit", "commit", "withdraw", "revoke", "close"]) {
    const p = proofFixture(t);
    p.submit();
    const check = () =>
      p.verify({
        ...rule,
        measure(target) {
          if (action === "edit")
            p.store((s) =>
              correct(s, p.scope, p.repo.revision, p.source, {
                next: "New check",
              }),
            );
          if (action === "commit")
            p.git("-C", "demo", "commit", "--allow-empty", "-qm", "Next");
          if (action === "withdraw")
            p.store((s) => setLearning(s, p.repo.project, false));
          if (action === "revoke") p.allow("codex", false);
          if (action === "close") p.agent.close();
          return rule.measure(target);
        },
      });
    if (action === "revoke" || action === "close") assert.throws(check);
    else assert.equal(check(), undefined);
    assert.equal(p.store(layout), 5);
  }
});

test("conflicting remedies, failed retests and an already correct baseline suspend guidance", (t) => {
  for (const change of [
    { before: 5, after: 5 },
    { before: 3, after: 4 },
    { resolution: "Read pages in reverse order" },
  ]) {
    const p = proofFixture(t);
    p.submit();
    p.verify();
    assert.deepEqual(p.read().hints, [rule.hint]);
    const result =
      "resolution" in change
        ? p.verifyAnother(
            { ...rule, resolution: change.resolution! },
            "Check reversed pages",
          )
        : p.verify({
            ...rule,
            measure: (target) => ({
              target,
              expected: 5,
              before: change.before!,
              after: change.after!,
            }),
          });
    assert.equal(result, "disputed");
    assert.equal(p.verify(), "disputed");
    const updated = { ...rule, revision: 2 };
    assert.equal(p.verify(updated), "disputed");
    assert.deepEqual(p.read(signal, [updated]).hints, []);
    assert.deepEqual(p.read().hints, []);
  }
});

test("proofs are removed atomically with candidates", (t) => {
  for (const action of ["correct", "forget", "withdraw", "disable", "expire"]) {
    const p = proofFixture(t);
    p.submit();
    p.verify();
    if (action === "expire")
      assert.equal(p.at(Date.now() + 30 * 86400000, proofs), 0);
    else
      p.store((s) => {
        if (action === "correct")
          correct(s, p.scope, p.repo.revision, p.source, { next: "New check" });
        if (action === "forget") forget(s, p.scope, p.source);
        if (action === "withdraw") setLearning(s, p.repo.project, false);
        if (action === "disable") disable(s);
        assert.equal(proofs(s), 0);
      });
    assert.equal(p.store(proofs), 0);
    assert.deepEqual(p.read().hints, []);
  }
});
