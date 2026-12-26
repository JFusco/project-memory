import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { connectConfirmedWriter } from "../../../server/lessons/inbox/delivery.ts";
import { registrations } from "../../../server/projects/proposal-registry.ts";
import { setTerminalPause } from "../../../server/projects/terminal-pause.ts";
import { readRoster } from "../../../server/store/proposal-roster.ts";
import { recallFixture } from "../lessons/inbox/recall-fixture.ts";
import { inventoryHintClaim } from "../../../server/lessons/inbox/provenance.ts";
import { readFileSync } from "node:fs";
import { read } from "../../../server/store/read.ts";
import { identity } from "../../../server/projects/identity.ts";
import { reviewPage } from "../../../server/lessons/inbox/review.ts";
import { enrollment } from "./proposal-fixture.ts";

const yes = () => true;

function terminal(t: TestContext) {
  const f = enrollment(t);
  f.change("apply", ["claude", "grok"]);
  const { directory, builds, repo, home } = f;
  function pause(
    paused: boolean,
    agent = "claude",
    expected = f.status().token,
    current = yes,
  ) {
    setTerminalPause(
      directory,
      { home, checkout: repo.root, builds, expected, agent, paused },
      current,
    );
  }
  const stamp = () => readRoster(directory, registrations)[0].writers[0].stamp;
  const state = () => readRoster(directory, registrations)[0].writers[0].intake;
  return { ...f, pause, state, stamp };
}

test("Pause denies queued and new reports and Resume requires a fresh connection", (t) => {
  const { connect, pause, state, stamp, stored, raw, status } = terminal(t);
  const old = connect();
  const before = stamp();
  const peer = connect("grok");
  const preview = status().token;
  pause(true);
  const paused = state();
  assert.equal(stamp(), before);
  assert.equal(paused?.paused, true);
  assert.equal(status().learning, true);
  assert.throws(() => pause(false, "claude", preview));
  assert.throws(() => old(raw, yes, yes));
  assert.throws(() => connect());
  assert.equal(stored().installed, false);
  peer(raw, yes, yes);
  assert.equal(stored().copies.length, 1);
  pause(false);
  assert.equal(state()?.paused, false);
  assert.equal(stamp(), before);
  assert.notEqual(state()?.generation, paused.generation);
  assert.throws(() => old(raw, yes, yes));
  assert.equal(stored().copies.length, 1);
  connect()(raw, yes, yes);
  assert.equal(stored().copies.length, 2);
});

test("a delayed confirmation cannot survive Pause and Resume", (t) => {
  const { directory, repo, builds, pause, stored, raw } = terminal(t);
  const prepare = connectConfirmedWriter(
    directory,
    repo.root,
    "grok",
    builds.grok,
  );
  const delayed = prepare(raw, yes)!;
  pause(true, "grok");
  pause(false, "grok");
  assert.throws(() => delayed(yes, yes, performance.now() + 2500));
  assert.equal(stored().installed, false);
});

test("cancellation, stale preview and an unknown target preserve the original decision", (t) => {
  const { pause, status, state, builds, connect } = terminal(t);
  let count = 0;
  assert.throws(() =>
    pause(true, "claude", status().token, () => ++count === 1),
  );
  assert.equal(state(), undefined);
  assert.throws(() => pause(true, "codex-desktop"));
  assert.throws(() => pause(true, "codex"));
  const prior = status().token;
  pause(true);
  assert.throws(() => pause(false, "claude", prior));
  builds.claude = "f".repeat(64);
  assert.throws(() => pause(false));
  assert.equal(state()?.paused, true);
  assert.throws(() => connect());
});

test("withdrawal separately removes pending drafts and ends the learning epoch", (t) => {
  const { pause, change, stored, connect, raw, status } = terminal(t);
  connect()(raw, yes, yes);
  pause(true);
  assert.equal(stored().copies.length, 1);
  change("withdraw");
  assert.equal(status().learning, false);
  assert.equal(stored().copies.length, 0);
  assert.throws(() => pause(false));
  change("enable");
  assert.throws(() => connect());
});

test("Pause leaves pending expiry, local review and authorized inventory recall intact", (t) => {
  const {
    save,
    ask,
    commit,
    repo,
    connect,
    raw,
    directory,
    home,
    builds,
    origin,
    status,
    file,
  } = recallFixture(t);
  save(inventoryHintClaim);
  commit(false);
  const recall = ask();
  connect()(raw, yes, yes);
  const before = readFileSync(file);
  const request = {
    home,
    checkout: repo.root,
    builds,
    agent: "claude",
    paused: true,
    expected: status().token,
  };
  setTerminalPause(directory, request, yes);
  assert.deepEqual(readFileSync(file), before);
  const revision = identity(repo.root).revision;
  read(home, repo.project, (s) => {
    assert.equal(reviewPage(s, origin, revision, "pending", 0).items.length, 1);
    assert.equal(reviewPage(s, origin, revision, "saved", 0).items.length, 1);
  });
  assert.equal(recall(yes, yes, performance.now() + 2500), true);
  assert.equal(ask()(yes, yes, performance.now() + 2500), true);
  setTerminalPause(
    directory,
    { ...request, paused: false, expected: status().token },
    yes,
  );
  assert.deepEqual(readFileSync(file), before);
});
