import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { proofFixture, rule, signal } from "./proof.ts";
import { recall } from "../../../server/lessons/recall.ts";
import type { Rule } from "../../../server/lessons/rule.ts";
import { forget } from "../../../server/retention/forget.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { identity } from "../../../server/projects/identity.ts";

const safe: Rule = { ...rule, recheckOnRecall: true };

function prepare(t: TestContext) {
  const p = proofFixture(t);
  assert.equal(p.submit(), "candidate");
  assert.equal(p.verify(), "verified");
  const commit = () =>
    p.git("-C", "demo", "commit", "--allow-empty", "-qm", "Next");
  commit();
  const reader = p.open("claude");
  const choice = reader.choose(reader.list().start);
  const saved = reader.save(choice.receipt, "Inspect feed", "New attempt");
  const binding = {
    ...p.bound,
    owner: reader.c,
    task: reader.session.task!,
    version: saved.version,
  };
  const read = (...rules: Rule[]) => p.read(signal, rules, binding).hints;
  return {
    ...p,
    binding,
    commit,
    read,
    advance: () => reader.save(saved.receipt, "New selection"),
  };
}

test("require a unique replayable rule and a fresh, complete comparison", (t) => {
  const p = prepare(t);
  let calls = 0;
  let prior: ReturnType<Rule["measure"]>;
  const here = identity(p.repo.root);
  const candidate: Rule = {
    ...safe,
    measure(target) {
      calls++;
      prior = rule.measure(target);
      return prior;
    },
  };
  assert.deepEqual(p.read(rule), []);
  assert.deepEqual(p.read({ ...candidate, revision: 2 }), []);
  assert.deepEqual(
    p.read({ ...candidate, hint: "A different correction" }),
    [],
  );
  assert.deepEqual(p.read(candidate, candidate), []);
  assert.deepEqual(
    p.read(candidate, { ...candidate, resolution: "Use a later batch" }),
    [],
  );
  assert.equal(calls, 0);
  assert.deepEqual(p.read(candidate), [rule.hint]);
  assert.equal(calls, 1);
  assert.ok(prior);
  assert.ok(Object.isFrozen(prior.target));
  assert.equal(prior.target.revision, here.revision);
  assert.equal(prior.target.task, p.binding.task);
  assert.notEqual(prior.target.checkpoint, p.source);
  const failures: Rule["measure"][] = [
    () => prior,
    () => undefined,
    () => {
      throw Error("no result");
    },
    (target) => ({ target, expected: 5, before: 5, after: 5 }),
    (target) => ({ target, expected: 5, before: 3, after: 4 }),
    (target) => ({ target, expected: 5, before: NaN, after: 5 }),
  ];
  for (const measure of failures)
    assert.deepEqual(p.read({ ...safe, measure }), []);
  assert.deepEqual(p.read(safe), [rule.hint]);
});

test("recheck authority and retained evidence after measuring outside the transaction", (t) => {
  for (const change of [
    "forget",
    "withdraw",
    "commit",
    "selection",
    "grant",
    "catalog",
    "expiry",
    "dispute",
    "share",
  ]) {
    const p = prepare(t);
    let completed = false;
    const candidate: Rule = {
      ...safe,
      measure(target) {
        if (change === "forget") p.store((s) => forget(s, p.scope, p.source));
        if (change === "withdraw")
          p.store((s) => setLearning(s, p.repo.project, false));
        if (change === "commit") p.commit();
        if (change === "selection") p.advance();
        if (change === "grant") p.allow("claude", false);
        if (change === "expiry") p.at(Date.now() + 30 * 86400000, p.count);
        if (change === "dispute")
          p.verifyAnother(
            { ...rule, resolution: "Use only the last page" },
            "Conflicting method",
          );
        completed = true;
        return rule.measure(target);
      },
    };
    const call = () =>
      recall(
        p.store,
        p.binding,
        signal,
        {
          version: 1,
          rules: () => (change === "catalog" && completed ? [] : [candidate]),
          share:
            change === "share"
              ? () => {
                  p.commit();
                  return undefined;
                }
              : undefined,
        },
        p.home,
        () => {},
      );
    if (change === "grant") assert.throws(call, /Permission/);
    else assert.deepEqual(call().hints, [], change);
    assert.equal(completed, true, change);
  }
});

test("current hints take precedence and replay uses only remaining slots in stable order", (t) => {
  const p = proofFixture(t);
  const observed: string[] = [];
  const catalog = Array.from({ length: 5 }, (_, i): Rule => ({
    ...safe,
    failed: "Skipped page " + i,
    hint: "Inspect page " + i,
    measure(target) {
      observed.push(String(i));
      return rule.measure(target);
    },
  }));
  for (const [i, item] of catalog.entries())
    assert.equal(p.verifyAnother(item, "First pass " + i), "verified");
  p.git("-C", "demo", "commit", "--allow-empty", "-qm", "Advance");
  const reader = p.open("claude");
  const fresh = reader.choose(reader.list().start);
  const saved = reader.save(fresh.receipt, "Check again", "Second pass");
  const binding = {
    ...p.bound,
    owner: reader.c,
    task: reader.session.task!,
    version: saved.version,
  };
  const current = { ...safe, hint: "Check this revision first" };
  assert.equal(p.verifyAnother(current, "New check"), "verified");
  catalog.push(current);
  observed.length = 0;
  const one = p.read(signal, catalog, binding);
  assert.equal(one.hints[0], current.hint);
  assert.equal(one.hints.length, 3);
  assert.equal(observed.length, 2);
  assert.deepEqual(p.read(signal, catalog.reverse(), binding), one);
  assert.deepEqual(observed.slice(0, 2), observed.slice(2));
});
