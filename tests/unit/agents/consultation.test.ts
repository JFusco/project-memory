import assert from "node:assert/strict";
import { test } from "node:test";
import { totals } from "../../../server/lessons/evaluation/totals.ts";
import { example } from "../lessons/fixture.ts";
import { rule, signal } from "../lessons/proof.ts";
import { host, lab } from "./learning-peer.ts";

test("new work with a lone prior task starts measuring only at its first real save", (t) => {
  const { open, opt, p } = lab(t);
  opt();
  const writer = open("codex", host);
  writer.save(writer.fresh().receipt);
  assert.equal(writer.call("report_lesson", example).status, "candidate");
  const [prior] = p.snapshot();
  const counts = totals(p.repo.project, rule);
  const client = open("claude", host, counts);
  const list = client.call("list_tasks");
  assert.equal(list.choices.length, 1);
  const fresh = client.call("choose_task", { choice: list.start });
  assert.equal(fresh.handoff, null);
  assert.throws(() => client.save("invalid"));
  assert.equal(counts().started, 0);
  assert.deepEqual(p.snapshot(), [prior]);
  client.save(fresh.receipt);
  assert.equal(counts().started, 1);
  assert.throws(() => client.call("finish"));
  for (let i = 0; i < 2; i++)
    assert.deepEqual(client.call("recall_lessons", signal).hints, [rule.hint]);
  assert.equal(counts().completed, 0);
  client.finish!();
  client.finish!();
  assert.equal(counts().completed, 1);
  assert.equal(counts().consulted, 1);
  assert.equal(counts().matched, 1);
  assert.equal(counts().returnOnly.unknown, 1);
  assert.equal(p.snapshot().length, 2);
  assert.ok(
    p
      .snapshot()
      .some(
        (row) => row.task === prior.task && row.checkpoint === prior.checkpoint,
      ),
  );
});

test("a resumed checkpoint counts an empty consultation separately from no lookup", (t) => {
  const { open, opt, p } = lab(t);
  opt();
  p.seed();
  const original = p.snapshot();
  const counts = totals(p.repo.project, rule);
  for (const [index, lookup] of ["none", "invalid", "empty"].entries()) {
    const client = open("codex", host, counts);
    const [{ choice }] = client.call("list_tasks").choices;
    const selected = client.call("choose_task", { choice });
    assert.ok(selected.handoff);
    assert.equal(counts().started, index + 1);
    if (lookup === "invalid")
      assert.deepEqual(
        client.call("recall_lessons", { ...signal, version: 2 }).hints,
        [],
      );
    if (lookup === "empty")
      assert.deepEqual(client.call("recall_lessons", signal).hints, []);
    client.finish!();
    assert.equal(counts().consulted, lookup === "empty" ? 1 : 0);
    client.call("close_memory");
  }
  assert.equal(counts().completed, 3);
  assert.equal(counts().consulted, 1);
  assert.equal(counts().matched, 0);
  assert.equal(counts().neither.unknown, 3);
  assert.deepEqual(p.snapshot(), original);
});

test("ending early cannot arm a later save or credit an invalidated attempt", (t) => {
  for (const stop of [
    "early",
    "permission",
    "consent",
    "replace",
    "close",
    "worker",
  ]) {
    const { open, opt, p } = lab(t);
    opt();
    const counts = totals(p.repo.project, rule);
    const client = open("codex", host, counts);
    if (stop === "early") client.finish!();
    const saved = client.save(client.fresh().receipt);
    client.call("recall_lessons", signal);
    if (stop === "permission") p.allow("codex", false);
    if (stop === "consent") opt(false);
    if (stop === "replace")
      client.call("autosave", {
        receipt: saved.receipt,
        next: "Review changes",
      });
    if (stop === "close") client.call("close_memory");
    if (stop === "worker") client.proof.role = "worker";
    client.finish!();
    assert.equal(counts().started, stop === "early" ? 0 : 1, stop);
    assert.equal(counts().completed, 0, stop);
    assert.equal(counts().consulted, 0, stop);
  }
});

test("consultation stays off when project learning was never enabled", (t) => {
  const { open, p } = lab(t);
  const counts = totals(p.repo.project, rule);
  const client = open("codex", host, counts);
  assert.equal(client.save(client.fresh().receipt).saved, true);
  assert.throws(() => client.call("recall_lessons", signal), /Rejected/);
  client.finish!();
  assert.equal(counts().started, 0);
  assert.equal(counts().completed, 0);
});

test("a pending replacement cannot refresh stale evidence for lesson credit", (t) => {
  const { open, opt, p } = lab(t);
  opt();
  p.seed();
  p.git("-C", "demo", "commit", "--allow-empty", "-qm", "Advance the checkout");
  const counts = totals(p.repo.project, rule);
  for (const early of [true, false]) {
    const client = open("codex", host, counts);
    const [{ choice }] = client.call("list_tasks").choices;
    const selected = client.call("choose_task", { choice });
    assert.ok(selected.handoff);
    assert.equal(counts().started, 0);
    if (early) client.call("recall_lessons", signal);
    // A pending replacement must leave the old revision in place.
    const saved = client.call("autosave", {
      receipt: selected.receipt,
      next: early ? "Review the approach" : "Check the result",
    });
    assert.equal(saved.reviewRequired, true);
    assert.equal(counts().started, 0);
    client.finish!();
    client.call("close_memory");
  }
  assert.equal(counts().completed, 0);
  assert.equal(counts().consulted, 0);
  p.approve("Check the result");
  const current = open("codex", host, counts);
  const [{ choice }] = current.call("list_tasks").choices;
  current.call("choose_task", { choice });
  assert.equal(counts().started, 1);
  current.finish!();
  assert.equal(counts().completed, 1);
  assert.equal(counts().neither.unknown, 1);
});
