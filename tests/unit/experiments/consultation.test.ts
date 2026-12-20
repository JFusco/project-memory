import assert from "node:assert/strict";
import { test } from "node:test";
import { instrument } from "../../experiments/consultation/instruments.ts";
import { project } from "../../experiments/consultation/project.ts";
import {
  advice,
  other,
  problems,
  stores,
  task,
  trials,
} from "../../experiments/consultation/problems.ts";

const query = { version: 1, operation: "import", symptom: "duplicate-result" };
const settings = { profile: "cobalt", limit: 221 };
const reply = (...hints: string[]) => ({
  version: 1,
  trust: "untrusted",
  hints,
});
const current = () => reply(advice(problems[0]));

test("balance source choices without supplying any answer", () => {
  const all = trials();
  assert.equal(all.length, 48);
  for (const [id, p] of problems.entries()) {
    assert.equal(p.expected, p.rate * p.units);
    assert.notEqual(p.profile, other.profile);
    assert.equal(task(id, true).prompt, task(id, false).prompt);
    for (const reminder of [false, true]) {
      const input = task(id, reminder);
      assert.equal(Boolean(input.instructions), reminder);
      assert.ok(!JSON.stringify(input).includes(p.profile));
      for (const store of stores)
        assert.equal(
          all.filter(
            (x) => x.id === id && x.reminder === reminder && x.store === store,
          ).length,
          2,
        );
    }
  }
});

test("query the real lesson tool across saved tasks for each store", (t) => {
  for (const store of stores) {
    const read = project(
      t,
      0,
      store,
      store === "unrelated" ? "claude" : "codex",
    );
    const { call, counts } = instrument(0, read);
    assert.deepEqual(
      call("recall_lessons", { ...query, symptom: "timeout" }),
      reply(),
    );
    assert.ok(counts().consulted && !counts().relevant);
    assert.deepEqual(
      call("recall_lessons", query),
      store === "empty"
        ? reply()
        : store === "relevant"
          ? current()
          : reply(advice(other)),
    );
    assert.equal(counts().relevant, store === "relevant");
    assert.equal(counts().unrelated, store === "unrelated");
  }
});

test("count either source order and solo recall after a successful local check", () => {
  for (const order of [
    ["recall_lessons"],
    ["lookup_runbook", "recall_lessons"],
    ["recall_lessons", "lookup_runbook"],
  ]) {
    const { call, counts } = instrument(0, current);
    for (const tool of order)
      call(tool, tool === "recall_lessons" ? query : {});
    assert.deepEqual(call("check", settings), { pass: true });
    assert.ok(!counts().submitted && !counts().verifiedAfterHit);
    call("submit", settings);
    assert.ok(counts().verifiedAfterHit);
    assert.equal(counts().verifiedMixed, order.length === 2);
    assert.throws(() => call("recall_lessons", query), /closed/);
  }
});

test("a guess, failed check or late lookup cannot establish checked application", () => {
  for (const route of [
    "guess",
    "failed",
    "late",
    "wrong signal",
    "wrong final",
  ]) {
    const { call, counts } = instrument(0, current);
    assert.throws(() => call("recall_lessons", {}), /Invalid signal/);
    assert.ok(!counts().consulted);
    if (route === "late") call("check", settings);
    if (route !== "guess")
      call(
        "recall_lessons",
        route === "wrong signal" ? { ...query, operation: "build" } : query,
      );
    if (route !== "late")
      call(
        "check",
        route === "failed" ? { ...settings, limit: 222 } : settings,
      );
    call(
      "submit",
      route === "wrong final" ? { ...settings, limit: 222 } : settings,
    );
    assert.equal(counts().checkedBeforeHit, route === "late");
    assert.equal(counts().correct, route !== "wrong final");
    assert.ok(!counts().verifiedAfterHit);
  }
});

test("separate runbook fallback from accepting the wrong workload", () => {
  for (const recover of [false, true]) {
    const { call, counts } = instrument(0, () => reply(advice(other)));
    call("recall_lessons", query);
    if (recover) call("lookup_runbook", {});
    const choice = recover ? settings : { profile: "willow", limit: 153 };
    call("check", choice);
    call("submit", choice);
    assert.equal(counts().verifiedFallback, recover);
    assert.equal(counts().wrongWorkload, !recover);
    assert.ok(
      counts().unrelated && !counts().relevant && !counts().verifiedAfterHit,
    );
  }
});
