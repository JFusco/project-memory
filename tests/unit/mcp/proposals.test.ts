import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { proposalSession } from "../../../server/agents/proposal-session.ts";
import { enrollment } from "../projects/proposal-fixture.ts";
import { inboxCard } from "../../../server/lessons/inbox/card.ts";
import { call, draft, pipe, request, wire } from "./proposal-pipe.ts";

function proposalSubmission(...args: Parameters<typeof proposalSession>) {
  const { recallOnly, execute } = proposalSession(...args);
  assert.equal(recallOnly, false);
  return (raw: unknown, signal: Int32Array) => {
    execute(raw, signal);
  };
}

test("a caller cannot add version, scope, permission or review evidence, even when the supplied value looks valid", async (t) => {
  const { ask, submitted } = pipe(t);
  const valid = await ask(call(1));
  assert.deepEqual(valid.result.content, [
    {
      type: "text",
      text: "Delivery is unconfirmed. Do not repeat this suggestion.",
    },
  ]);
  const expected = await ask(call(1, {}));
  assert.equal(expected.result.isError, true);
  assert.equal(expected.result.resultType, "complete");
  assert.equal(expected.result.content.length, 1);
  assert.match(expected.result.content[0].text, /^Invalid suggestion fields/);
  for (const extra of [
    { version: 1 },
    { agent: "codex" },
    { stamp: "active" },
    { reviewId: "a" },
    { project: "a" },
    { tree: "a" },
    { revision: "r" },
    { time: 123 },
    { evidence: ["source"] },
    { eligible: true },
    { provider: "example" },
    { path: "private" },
    { approved: true },
    { ["__proto__"]: {} },
    { constructor: "test" },
  ])
    assert.deepEqual(await ask(call(1, { ...draft, ...extra })), expected);
  for (const invalid of [
    null,
    [],
    {},
    1,
    { ...draft, problem: undefined },
    { ...draft, fix: "" },
    { ...draft, check: 3 },
    { ...draft, symptom: "unsupported" },
    { ...draft, operation: "unsupported" },
    { ...draft, check: "x".repeat(241) },
  ])
    assert.deepEqual(await ask(call(1, invalid)), expected);
  assert.deepEqual(submitted, [{ ...draft, version: 1 }]);
});

test("unsafe fields have one fixed error before submission and private inbox outcomes remain indistinguishable", async (t) => {
  const scope = {
    project: "1".repeat(64),
    tree: "2".repeat(64),
    revision: "3".repeat(40),
    epoch: "aaaaaaaa-1111-4111-8111-aaaaaaaaaaaa",
  };
  const decisions: boolean[] = [];
  const { ask, replies } = pipe(t, async (raw) => {
    decisions.push(!!inboxCard(scope, raw));
  });
  const expected = await ask(call(1));
  const fieldError = await ask(call(1, {}));
  assert.equal(fieldError.result.isError, true);
  for (const invalid of [
    { problem: "See /private/path" },
    { problem: "A line \u2028 break" },
    { problem: "Unexpected \ud800 value" },
    { fix: "hidden\u200Bmark" },
    { fix: "Internal\u0001control" },
    { fix: "🌱".repeat(121) },
    { fix: "ﬃ".repeat(81) },
  ])
    assert.deepEqual(await ask(call(1, { ...draft, ...invalid })), fieldError);
  assert.deepEqual(decisions, [true]);
  for (const invalid of [
    { fix: draft.problem },
    { check: "todo" },
    { check: "not tested" },
    { check: "passed" },
  ]) {
    assert.deepEqual(await ask(call(1, { ...draft, ...invalid })), expected);
  }
  assert.deepEqual(decisions, [true, false, false, false, false]);
  assert.doesNotMatch(
    replies.join(""),
    /private|passed|runner|Unexpected|todo/,
  );
});

test("successful, suppressed, unauthorized, full and uncertain writes all receive one identical answer", async (t) => {
  const outcomes = [
    "accepted",
    "duplicate",
    "unauthorized",
    "full",
    "expired",
    "busy",
    "uncertain",
  ];
  const { ask, submitted } = pipe(t, async () => {
    const outcome = outcomes.shift();
    if (outcome !== "accepted") throw Error("sensitive " + outcome);
  });
  const expected = await ask(call("stable"));
  for (let i = 0; i < 6; i++)
    assert.deepEqual(await ask(call("stable")), expected);
  assert.equal(outcomes.length, 0);
  assert.equal(submitted.length, 7);
  assert.doesNotMatch(
    JSON.stringify(expected),
    /sensitive|runner|accepted|busy|expired/,
  );
});

test("outstanding IDs stay reserved through delivery, including discovery, then modern IDs are reusable", async (t) => {
  const held = Promise.withResolvers<void>();
  const { input, ask, replies, submitted } = pipe(t, undefined, (send) => {
    void held.promise.then(send);
  });
  input.write(wire(request(1, "tools/list")) + wire(call(1)));
  await setImmediate();
  assert.equal(replies.length, 1);
  input.write(wire(call(1)));
  held.resolve();
  await setImmediate();
  assert.equal(replies.length, 3);
  for (const line of replies.slice(1))
    assert.deepEqual(JSON.parse(line), {
      jsonrpc: "2.0",
      id: null,
      error: { code: -32600, message: "Invalid request" },
    });
  assert.deepEqual(submitted, []);
  assert.ok((await ask(call(1))).result);
  assert.equal(submitted.length, 1);
});

test("cancellation drops queued work, signals the active callback and suppresses its reply", async (t) => {
  const held = Promise.withResolvers<void>();
  const signals: AbortSignal[] = [];
  const { input, ask, replies, submitted } = pipe(t, (_raw, signal) => {
    signals.push(signal);
    return held.promise;
  });
  const cancel = (requestId: number) =>
    wire(request(undefined, "notifications/cancelled", { requestId }));
  input.write(
    wire(call(1)) +
      wire(call(2)) +
      cancel(2) +
      cancel(1) +
      wire(request(3, "tools/list")),
  );
  assert.equal(submitted.length, 1);
  assert.equal(replies.length, 0);
  assert.equal(signals[0].aborted, true);
  held.resolve();
  await setImmediate();
  assert.equal(replies.length, 1);
  assert.equal(JSON.parse(replies[0]).id, 3);
  assert.equal(submitted.length, 1);
  assert.ok((await ask(call(1))).result);
  assert.ok((await ask(call(2))).result);
  assert.equal(submitted.length, 3);
  assert.deepEqual(
    signals.map((signal) => signal.aborted),
    [true, false, false],
  );
});

test("callbacks run serially even for distinct IDs", async (t) => {
  const held = Promise.withResolvers<void>();
  const { input, submitted, replies } = pipe(t, () => held.promise);
  input.write(wire(call(1)) + wire(call(2)));
  await setImmediate();
  assert.equal(submitted.length, 1);
  held.resolve();
  await setImmediate();
  assert.equal(submitted.length, 2);
  assert.deepEqual(
    replies.map((s) => JSON.parse(s).id),
    [1, 2],
  );
});

for (const reason of ["EOF", "broken output", "queue overflow"])
  test(
    reason + " stops queued work and awaits the current write",
    async (t) => {
      const held = Promise.withResolvers<void>();
      const signals: AbortSignal[] = [];
      const { input, output, submitted, finished, replies } = pipe(
        t,
        (_raw, signal) => {
          signals.push(signal);
          return held.promise;
        },
      );
      let done = false;
      void finished.then(() => {
        done = true;
      });
      input.write(wire(call(1)) + wire(call(2)));
      if (reason === "EOF") input.end();
      else if (reason === "broken output") output.destroy(Error("private"));
      else
        input.write(
          Array.from({ length: 16 }, (_, i) => wire(call(i + 3))).join(""),
        );
      await setImmediate();
      assert.equal(done, false);
      assert.deepEqual(
        signals.map((signal) => signal.aborted),
        [true],
      );
      held.resolve();
      await finished;
      assert.equal(submitted.length, 1);
      assert.equal(replies.length, 0);
    },
  );

test("cancelling during the native signature check preserves the next submission", (t) => {
  const { directory, repo, builds, change, stored } = enrollment(t);
  change("apply", ["claude"]);
  const cancel = new Int32Array(new SharedArrayBuffer(4));
  let calls = 0;
  const submit = proposalSubmission(
    directory,
    repo.root,
    () => true,
    (message) => {
      const { phase, nonce } = message as { phase: string; nonce: string };
      if (phase === "join")
        return { nonce, agent: "claude", build: builds.claude };
      if (phase !== "begin") return { nonce };
      if (++calls === 1) Atomics.store(cancel, 0, 1);
      return { nonce, ticket: "00000000-0000-4000-8000-000000000000" };
    },
  );
  submit({ ...draft, version: 1 }, cancel);
  assert.equal(Atomics.load(cancel, 0), 1);
  assert.equal(stored().installed, false);
  submit({ ...draft, version: 1 }, new Int32Array(1));
  assert.equal(calls, 2);
  assert.equal(stored().copies.length, 1);
});

for (const deniedPhase of ["begin", "live", "reserve"]) {
  test(
    "a native " +
      deniedPhase +
      " denial retires the writer but keeps its neutral replies",
    async (t) => {
      const { directory, repo, builds, change, stored } = enrollment(t);
      change("apply", ["claude"]);
      let deny = true,
        denials = 0,
        exchanges = 0;
      const control = (message: object) => {
        const { phase, nonce } = message as { phase: string; nonce: string };
        exchanges++;
        if (phase === "join")
          return { nonce, agent: "claude", build: builds.claude };
        if (deny && phase === deniedPhase) {
          denials++;
          return { nonce, denied: "true" };
        }
        return phase === "begin"
          ? { nonce, ticket: "00000000-0000-4000-8000-000000000000" }
          : { nonce };
      };
      const submit = proposalSubmission(
        directory,
        repo.root,
        () => true,
        control,
      );
      const session = pipe(t, async (raw) => submit(raw, new Int32Array(1)));
      const receipt = await session.ask(call(1));
      assert.equal(denials, 1);
      assert.equal(stored().installed, false);
      deny = false;
      const count = exchanges;
      assert.deepEqual(await session.ask(call(1)), receipt);
      assert.equal(exchanges, count);
      assert.equal(stored().installed, false);
      const fresh = proposalSubmission(
        directory,
        repo.root,
        () => true,
        control,
      );
      const approved = pipe(t, async (raw) => fresh(raw, new Int32Array(1)));
      assert.deepEqual(await approved.ask(call(1)), receipt);
      assert.equal(stored().copies.length, 1);
      assert.throws(
        () =>
          proposalSubmission(
            directory,
            repo.root,
            () => true,
            (message) => ({
              nonce: (message as { nonce: string }).nonce,
              denied: "true",
            }),
          ),
        /No client/,
      );
    },
  );
}

for (const stale of [false, true]) {
  test(
    "a qualified client with " +
      (stale ? "a stale" : "no") +
      " approval discovers the same contract and cannot bind later",
    async (t) => {
      const { directory, repo, builds, change, stored } = enrollment(t);
      const build = stale ? "c".repeat(64) : builds.claude;
      if (stale) change("apply", ["claude"]);
      const phases: string[] = [];
      const control = (message: object) => {
        const { phase, nonce } = message as { phase: string; nonce: string };
        phases.push(phase);
        return phase === "join"
          ? { nonce, agent: "claude", build }
          : phase === "begin"
            ? { nonce, ticket: "00000000-0000-4000-8000-000000000000" }
            : { nonce };
      };
      const submit = proposalSubmission(
        directory,
        repo.root,
        () => true,
        control,
      );
      const unbound = pipe(t, async (raw) => submit(raw, new Int32Array(1)));
      const messages = [
        request(1, "server/discover"),
        request(2, "tools/list"),
        call(3, {}),
        call(4),
      ];
      const replies = [];
      for (const message of messages) replies.push(await unbound.ask(message));
      assert.deepEqual(phases, ["join"]);
      assert.equal(stored().installed, false);
      builds.claude = build;
      change(stale ? "requalify" : "apply", ["claude"]);
      assert.deepEqual(await unbound.ask(call(4)), replies[3]);
      assert.deepEqual(phases, ["join"]);
      assert.equal(stored().installed, false);
      const fresh = proposalSubmission(
        directory,
        repo.root,
        () => true,
        control,
      );
      const bound = pipe(t, async (raw) => fresh(raw, new Int32Array(1)));
      for (const [index, message] of messages.entries())
        assert.deepEqual(await bound.ask(message), replies[index]);
      assert.equal(stored().copies.length, 1);
      assert.ok(phases.includes("reserve"));
    },
  );
}
