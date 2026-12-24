import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { proposalSession } from "../../../server/agents/proposal-session.ts";
import { connectDesktop } from "../../../server/lessons/desktop/admit.ts";
import { draftWorkspace } from "../../../server/agents/codex/draft-workspace.ts";
import { staging } from "../lessons/desktop/fixture.ts";
import { draft, meta, pipe, request } from "../mcp/proposal-pipe.ts";
import { call } from "./codex/demo-call.ts";

const directory = "/disposable";
const raw = { checkout: "/claim", draft };
const build = "f".repeat(64);
const join = { agent: "codex-desktop", build, mode: "desktop" };
const flag = () => new Int32Array(new SharedArrayBuffer(4));

test("a Desktop signed join cannot be reused as a CLI registration or vice versa", () => {
  const connect = () => assert.fail("invalid client reached enrollment");
  function denied(reply: object, target: string | typeof connect = connect) {
    const control = (msg: object) => ({
      nonce: (msg as { nonce: string }).nonce,
      ...reply,
    });
    assert.throws(
      () => proposalSession(directory, target, () => true, control),
      /No client/,
    );
  }
  for (const bad of [
    { ...join, mode: "recall" },
    { ...join, mode: undefined },
    { ...join, agent: "codex" },
    { ...join, build: build.slice(1) },
    { ...join, build: "0".repeat(63) + "g" },
    { ...join, extra: true },
    { ...join, denied: false },
    { ...join, nonce: "wrong" },
    { agent: "codex", build },
    { agent: "codex-desktop", build },
  ])
    denied(bad);
  denied(join, "/cli");
  denied({ agent: join.agent, build }, "/cli");
});

function control(failure = "", onBegin = () => {}) {
  const phases: string[] = [];
  let ticket: string;
  function exchange(msg: object) {
    const request = msg as { phase: string; nonce: string; ticket?: string };
    const { phase, nonce } = request;
    phases.push(phase);
    if (phase === "join") return { nonce, ...join };
    if (phase === failure) return { nonce, denied: true };
    if (phase === "begin") {
      onBegin();
      ticket = randomUUID();
      return { nonce, ticket };
    }
    if (phase === "reserve" && request.ticket !== ticket)
      return { nonce, denied: true };
    return { nonce };
  }
  return { exchange, phases };
}

for (const source of [undefined, "codex"]) {
  test(`Desktop queues a registered draft with source ${source ?? "omitted"}`, async (t) => {
    const f = staging(t);
    f.decide("enable");
    const { exchange, phases } = control();
    const { execute, recallOnly } = proposalSession(
      f.directory,
      connectDesktop,
      () => true,
      exchange,
    );
    assert.equal(recallOnly, false);
    const { ask } = pipe(
      t,
      async (value, _signal, until) => execute(value, flag(), until),
      undefined,
      draftWorkspace,
    );
    function prepare(checkout: string) {
      const workspaces = { [checkout]: {} };
      const turn = { workspaces, source };
      const { params } = call("prepare_lesson", 1, "chat", turn, f.card);
      return request(1, "tools/call", {
        ...params,
        _meta: { ...meta, ...params._meta },
      });
    }
    const refused = await ask(prepare("/unregistered"));
    assert.equal(f.inspect().rows.length, 0);
    const delivered = await ask(prepare(f.repo.root));
    assert.deepEqual(delivered, refused);
    assert.match(delivered.result.content[0].text, /Delivery is unconfirmed/);
    assert.equal(phases.filter((p) => p === "reserve").length, 1);
    assert.equal(f.inspect().rows.length, 1);
    assert.deepEqual(f.stored().copies, []);
  });
}

test("changed identity or ticket denial retires Desktop without re-pinning", () => {
  for (const failure of ["begin", "live", "reserve"]) {
    const { exchange, phases } = control(failure);
    let pins = 0;
    const { execute } = proposalSession(
      directory,
      () => {
        pins++;
        return (_root, _value, live, accept) => {
          if (live() && accept()) phases.push("accepted");
        };
      },
      () => true,
      exchange,
    );
    const ask = () => execute(raw, flag(), performance.now() + 2500);
    ask();
    assert.equal(phases.at(-1), failure);
    const length = phases.length;
    ask();
    assert.equal(phases.length, length);
    assert.equal(pins, 1);
  }
});

test("authentication never resets a Desktop deadline or revives cancelled work", (t) => {
  let now = 100;
  t.mock.method(performance, "now", () => now);
  const cancelled = flag();
  const { exchange, phases } = control("", () => {
    now += 10;
    if (now === 120) Atomics.store(cancelled, 0, 1);
  });
  const budgets: (number | undefined)[] = [];
  const { execute } = proposalSession(
    directory,
    () => (_checkout, _raw, _live, _accept, until) => {
      budgets.push(until);
    },
    (until) => {
      budgets.push(until);
      return true;
    },
    exchange,
  );
  for (const deadline of [undefined, NaN, Infinity, now])
    execute(raw, flag(), deadline);
  assert.deepEqual(phases, ["join"]);
  execute(raw, flag(), now + 10);
  execute(raw, cancelled, now + 100);
  execute(raw, cancelled, now + 100);
  assert.deepEqual(phases, ["join", "begin", "begin"]);
  assert.deepEqual(budgets, [110, 210]);
  execute(raw, flag(), now + 100);
  assert.deepEqual(budgets, [110, 210, 220, 220]);
});

test("a failed Desktop handshake cannot leave an inert sender connected", () => {
  const { exchange, phases } = control();
  assert.throws(
    () =>
      proposalSession(
        directory,
        () => {
          throw Error("unavailable");
        },
        () => true,
        exchange,
      ),
    /Desktop drafts unavailable/,
  );
  assert.deepEqual(phases, ["join"]);
});
