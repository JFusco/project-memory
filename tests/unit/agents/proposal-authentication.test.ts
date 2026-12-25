import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test, type TestContext } from "node:test";
import { proposalSession } from "../../../server/agents/proposal-session.ts";
import { enrollment } from "../projects/proposal-fixture.ts";

function trial(t: TestContext, delay: Record<string, number>, agent = "codex") {
  const f = enrollment(t);
  f.builds.codex = "c".repeat(64);
  f.change("apply", [agent]);
  const log: [string, number | undefined][] = [];
  let at = 0;
  t.mock.method(performance, "now", () => at);
  function elapse(phase: string, until?: number) {
    log.push([phase, until === undefined ? undefined : until - at]);
    at += delay[phase] ?? 0;
  }
  const begin = () =>
    proposalSession(
      f.directory,
      f.repo.root,
      (until) => {
        elapse("host", until);
        return true;
      },
      (m, _limit, until) => {
        const { phase, nonce } = m as Record<string, string>;
        elapse(phase, until);
        if (phase === "join") return { nonce, agent, build: f.builds[agent] };
        if (phase === "begin") return { nonce, ticket: randomUUID() };
        return { nonce };
      },
    );
  return { begin, log, ...f };
}

test("Codex discovery and authorization can both outlast one receive without replay", (t) => {
  const f = trial(t, { join: 3100, host: 900, begin: 3100 });
  f.begin().execute(f.raw, new Int32Array(1));
  assert.deepEqual(f.log.slice(0, 3), [
    ["join", 5000],
    ["host", 6000],
    ["begin", 5100],
  ]);
  assert.equal(f.log.filter(([phase]) => phase === "reserve").length, 1);
  assert(
    f.log
      .slice(3)
      .every(
        ([phase, deadline]) =>
          ["reserve", "live"].includes(phase) && deadline === undefined,
      ),
  );
  assert.equal(f.stored().copies.length, 1);
});

test("an expired join reply cannot open a writer", (t) => {
  const f = trial(t, { join: 5000 });
  assert.throws(f.begin, /No client/);
  assert.deepEqual(f.log, [["join", 5000]]);
  assert.equal(f.stored().installed, false);
});

for (const [phase, delays] of [
  ["host", { host: 6000 }],
  ["begin", { host: 1500, begin: 4500 }],
  ["reserve", { host: 900, begin: 3100, reserve: 2500 }],
] as const) {
  test("a late Codex " + phase + " cannot authorize a proposal", (t) => {
    const f = trial(t, delays);
    f.begin().execute(f.raw, new Int32Array(1));
    assert.equal(f.log.at(-1)?.[0], phase);
    assert.equal(f.stored().installed, false);
  });
}

test("a direct Claude proposal does not receive a Codex authorization allowance", (t) => {
  const f = trial(t, {}, "claude");
  f.begin().execute(f.raw, new Int32Array(1));
  assert(f.log.slice(1).every(([, until]) => until === undefined));
  assert.equal(f.stored().copies.length, 1);
});
