import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test, type TestContext } from "node:test";
import { proposalSession } from "../../../server/agents/proposal-session.ts";
import { inventoryHintClaim } from "../../../server/lessons/inbox/provenance.ts";
import { recallFixture } from "../lessons/inbox/recall-fixture.ts";

function session(t: TestContext, deny = "", mode = "recall") {
  const { directory, repo, builds, save, commit } = recallFixture(t);
  save(inventoryHintClaim);
  commit(false);
  const ticket = randomUUID();
  const phases: string[] = [];
  const reservations: unknown[] = [];
  const now = performance.now.bind(performance);
  let offset = 0;
  t.mock.method(performance, "now", () => now() + offset);
  const deadlines: (number | undefined)[] = [];
  const current = (until?: number) => {
    phases.push("current");
    deadlines.push(until);
    if (deny === "host mismatch") return false;
    if (deny === "host timeout") {
      deny = "";
      return null;
    }
    if (deny === "slow current") {
      deny = "";
      offset += 2500;
    }
    if (deny === "shared") offset += 600;
    return true;
  };
  const control = (message: object) => {
    const request = message as {
      phase: string;
      nonce: string;
      ticket?: string;
    };
    const { phase, nonce } = request;
    phases.push(phase);
    if (phase === "join")
      return { nonce, agent: "claude", build: builds.claude, mode };
    if (phase === "begin") {
      if (deny === "begin") return { nonce, denied: true };
      if (deny === "malformed") return { nonce };
      if (deny === "slow begin" || deny === "shared") {
        offset += deny === "shared" ? 600 : 2500;
        deny = "";
      }
      return { nonce, ticket };
    }
    if (phase === "reserve") reservations.push(request.ticket);
    if (
      phase === deny ||
      (phase === "live" && deny === "last" && phases.at(-4) === "reserve")
    )
      return { nonce, denied: true };
    return { nonce };
  };
  const { recallOnly, execute } = proposalSession(
    directory,
    repo.root,
    current,
    control,
  );
  assert.equal(recallOnly, true);
  const ask = (input?: unknown, until = performance.now() + 2500) =>
    execute(input, new Int32Array(1), until);
  return { ask, phases, reservations, ticket, deadlines };
}

test("only a zero-input recall consumes the authenticated begin ticket exactly once", (t) => {
  const { ask, reservations, ticket, phases } = session(t);
  assert.equal(ask({}), false);
  assert.deepEqual(reservations, []);
  assert.equal(ask(), true);
  assert.deepEqual(reservations, [ticket]);
  assert.deepEqual(phases.slice(-4), ["reserve", "live", "live", "live"]);
});

test("unknown native modes are rejected at join", (t) => {
  assert.throws(() => session(t, "", "other"), /No client/);
});

for (const step of ["reserve", "last"]) {
  test(
    "denial at " + step + " suppresses recall and retires the session",
    (t) => {
      const { ask, reservations, ticket, phases } = session(t, step);
      assert.equal(ask(), false);
      assert.deepEqual(reservations, [ticket]);
      const count = phases.length;
      assert.equal(ask(), undefined);
      assert.equal(phases.length, count);
    },
  );
}

for (const step of ["current", "begin"]) {
  test("the recall deadline includes " + step + " authentication", (t) => {
    const { ask, phases } = session(t, "slow " + step);
    assert.equal(ask(), undefined);
    assert.deepEqual(
      phases,
      step === "current" ? ["join", "current"] : ["join", "current", "begin"],
    );
    assert.equal(ask(), true);
  });
}

test("queue time, host validation and native begin consume one admission budget", (t) => {
  const { ask, phases, deadlines } = session(t, "shared");
  assert.equal(ask(undefined, performance.now() - 1), undefined);
  assert.deepEqual(phases, ["join"]);
  // With only 1s left, two 600ms checks must leave no time for lookup.
  const until = performance.now() + 1000;
  assert.equal(ask(undefined, until), undefined);
  assert.deepEqual(deadlines, [until]);
  assert.deepEqual(phases, ["join", "current", "begin"]);
  assert.equal(ask(), true);
});

test("a local host subprocess timeout withholds only that request", (t) => {
  const { ask, phases } = session(t, "host timeout");
  assert.equal(ask(), undefined);
  assert.deepEqual(phases, ["join", "current"]);
  assert.equal(ask(), true);
});

for (const failure of ["host mismatch", "begin", "malformed"]) {
  test(failure + " permanently retires the connection", (t) => {
    const { ask, phases } = session(t, failure);
    assert.equal(ask(), undefined);
    assert.deepEqual(
      phases,
      failure === "host mismatch"
        ? ["join", "current"]
        : ["join", "current", "begin"],
    );
    const length = phases.length;
    assert.equal(ask(), undefined);
    assert.equal(phases.length, length);
  });
}
