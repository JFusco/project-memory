import assert from "node:assert/strict";
import { test } from "node:test";
import { learningTools } from "../../../../server/mcp/lessons.ts";
import { example } from "../../lessons/fixture.ts";
import { rule, signal } from "../../lessons/proof.ts";
import { session } from "./terminal-peer.ts";

test("a fresh attested session reports only after selection and save, then closes", (t) => {
  const { client, grant, learn, prepare } = session(t);
  assert.throws(prepare, /Terminal unavailable/);
  grant(true);
  assert.throws(prepare, /Terminal unavailable/);
  learn(true);
  const { peer, proof, inspect, frame } = client();
  const start = prepare();
  const tools = start.registration.dynamicTools.map((x) => x.name);
  assert.deepEqual(
    tools,
    learningTools.map((x) => x.name),
  );
  assert.match(
    start.registration.developerInstructions,
    /list_tasks.*report_lesson/,
  );
  const link = start.open(peer, inspect);
  assert.throws(() => start.open(peer, inspect), /Already opened/);
  let n = 0;
  function call(name: string, args: unknown = {}) {
    const { id, result } = link.request(peer, frame(name, args, ++n));
    assert.equal(id, n);
    assert.ok(result.success);
    return JSON.parse(result.contentItems[0].text);
  }
  const offer = call("list_tasks");
  const { receipt } = call("choose_task", { choice: offer.start });
  assert.ok(
    call("autosave", {
      receipt,
      title: "Batch totals",
      next: "Review totals",
      failed: example.failed,
      decision: example.resolution,
      verification: example.reportedCheck,
    }).saved,
  );
  assert.equal(call("report_lesson", example).status, "candidate");
  link.end(proof.turn);
  proof.turn = "second";
  link.begin(proof.turn);
  assert.deepEqual(call("recall_lessons", signal).hints, [rule.hint]);
  assert.equal(call("close_memory").closed, true);
  assert.throws(
    () => link.request(peer, frame("list_tasks", {}, ++n)),
    /Terminal unavailable/,
  );
});

test("changes before discovery and during a session require a new connection", (t) => {
  const { grant, learn, prepare, client } = session(t);
  grant(true);
  learn(true);
  const { peer, inspect } = client();
  const first = prepare();
  grant(true);
  assert.throws(() => first.open(peer, inspect), /Terminal unavailable/);
  const second = prepare();
  learn(false);
  assert.throws(() => second.open(peer, inspect), /Terminal unavailable/);
  learn(true);
  let inspections = 0;
  assert.throws(
    () =>
      prepare().open(peer, () => {
        // begin() has checked consent, but connect() has not run yet.
        if (++inspections === 2) learn(false);
        return inspect();
      }),
    { message: "Terminal unavailable" },
  );
  assert.ok(inspections > 2);
  learn(true);
  const next = client();
  const link = prepare().open(next.peer, next.inspect);
  grant(false);
  assert.throws(
    () => link.request(next.peer, next.frame()),
    /Terminal unavailable/,
  );
  grant(true);
  assert.throws(
    () => link.request(next.peer, next.frame()),
    /Terminal unavailable/,
  );
});

test("withdrawal during the final recall inspection withholds the hint", (t) => {
  const { client, grant, learn, prepare } = session(t);
  grant(true);
  learn(true);
  const { peer, inspect, frame } = client();
  let inspections = 0;
  let withdrawOn = 0;
  let withdrawn = false;
  const link = prepare().open(peer, () => {
    if (++inspections === withdrawOn) {
      learn(false);
      withdrawn = true;
    }
    return inspect();
  });
  let n = 0;
  function call(name: string, args: unknown = {}) {
    const { result } = link.request(peer, frame(name, args, ++n));
    assert.ok(result.success);
    return JSON.parse(result.contentItems[0].text);
  }
  const offer = call("list_tasks");
  const { receipt } = call("choose_task", { choice: offer.start });
  assert.ok(
    call("autosave", {
      receipt,
      title: "Batch totals",
      next: "Review totals",
      failed: example.failed,
      decision: example.resolution,
      verification: example.reportedCheck,
    }).saved,
  );
  assert.equal(call("report_lesson", example).status, "candidate");
  inspections = 0;
  assert.deepEqual(call("recall_lessons", signal).hints, [rule.hint]);
  // Withdraw at the last inspection of the same recall operation.
  withdrawOn = inspections;
  inspections = 0;
  assert.throws(() => call("recall_lessons", signal), {
    message: "Terminal unavailable",
  });
  assert.ok(withdrawn);
  assert.equal(inspections, withdrawOn);
});

test("discovery must match the prepared registration", (t) => {
  const { client, grant, learn, prepare } = session(t);
  grant(true);
  learn(true);
  const { peer, inspect } = client();
  const start = prepare();
  start.registration.dynamicTools.pop();
  assert.throws(() => start.open(peer, inspect), {
    message: "Terminal unavailable",
  });
  const next = client();
  const unchanged = prepare();
  assert.equal(unchanged.registration.dynamicTools.length, 6);
  const link = unchanged.open(next.peer, next.inspect);
  assert.ok(link.request(next.peer, next.frame()).result.success);
});
