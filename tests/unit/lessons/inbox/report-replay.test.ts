import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { once } from "node:events";
import { test, type TestContext } from "node:test";
import type { RetentionSender } from "../../../../server/lessons/inbox/retention.ts";
import {
  activateRetention,
  prepareRetention,
  previewRetention,
} from "../../../../server/projects/retention-selection.ts";
import { read } from "../../../../server/store/read.ts";
import { enrollment } from "../../projects/proposal-fixture.ts";

// Adapted from Engram's observation_save_operation_test.go at 1d0a41d.
// The scoped card is the identity here. Changed wording is a separate report.
const report = {
  operation: "import",
  symptom: "incomplete-result",
  problem: "Replay-safe title",
  fix: "Replay-safe content.",
  check: "Compared the saved rows after a second import",
};
const yes = () => true;

function approved(t: TestContext, agents = ["claude"]) {
  const { change, home, builds, repo, directory } = enrollment(t);
  builds.codex = "c".repeat(64);
  const stamps = new Set<string>();
  const callers = new Map<string, RetentionSender>();
  for (const agent of agents) {
    change("apply", [agent]);
    const target = { agent, checkout: repo.root, build: builds[agent] };
    const targets = [{ ...target, audience: "terminal" as const }];
    const preview = previewRetention(directory, targets);
    const prepared = prepareRetention(directory, targets, preview.token, yes);
    assert.equal(prepared.pending.length, 1);
    activateRetention(directory, prepared.pending, prepared.token, yes);
    stamps.add(prepared.pending[0]);
    callers.set(agent, {
      ...target,
      channel: "retain",
      client: "terminal",
      foreground: true,
      excluded: false,
      primary: false,
    });
  }
  assert.equal(stamps.size, agents.length);
  const records = () =>
    read(home, repo.project, ({ db }) => ({
      saves: db.prepare("SELECT * FROM lesson_saved ORDER BY rowid").all(),
      origins: db.prepare("SELECT * FROM lesson_origin ORDER BY rowid").all(),
      pending: db.prepare("SELECT * FROM lesson_pending").all(),
    }));

  async function deliver(
    raw: typeof report,
    agents = ["claude"],
    loseReply = false,
  ) {
    const writers = agents.map((agent) => {
      const caller = callers.get(agent);
      assert.ok(caller);
      const child = fork(
        new URL("./report-replay-writer.ts", import.meta.url),
        [],
        {
          timeout: 20000,
          stdio: ["ignore", "ignore", "inherit", "ipc"],
        },
      );
      const exit = once(child, "exit");
      const ready = Promise.race([once(child, "message"), exit]);
      child.send({ directory, caller });
      return { child, ready, exit };
    });
    try {
      const replies = await Promise.all(writers.map((w) => w.ready));
      for (const [reply] of replies) assert.equal(reply, "ready");
      for (const { child } of writers) child.send({ raw, loseReply });
      for (const { exit } of writers)
        assert.deepEqual(await exit, [loseReply ? 74 : 0, null]);
    } finally {
      for (const { child } of writers)
        if (child.exitCode === null && child.signalCode === null)
          child.kill("SIGKILL");
      await Promise.all(writers.map((w) => w.exit));
    }
  }
  return { records, deliver };
}

function checkOriginal({
  saves,
  origins,
  pending,
}: ReturnType<ReturnType<typeof approved>["records"]>) {
  assert.equal(saves.length, 1);
  assert.equal(saves[0].fix, report.fix);
  assert.equal(origins.length, 1);
  assert.equal(origins[0].token, saves[0].token);
  assert.equal(origins[0].id, saves[0].id);
  assert.match(String(origins[0].receipt), /^[a-f0-9]{64}$/);
  assert.deepEqual(pending, []);
}

test("a lost reply and restart preserve the original receipt and changed content is independent", async (t) => {
  const { records, deliver } = approved(t);
  await deliver(report, ["claude"], true);
  const first = records();
  checkOriginal(first);
  await deliver(report);
  assert.deepEqual(records(), first);
  const changed = {
    ...report,
    fix: "Different content under the same operation id.",
  };
  await deliver(changed);
  const { saves, origins } = records();
  assert.equal(saves.length, 2);
  assert.equal(origins.length, 2);
  assert.deepEqual(saves[0], first.saves[0]);
  assert.deepEqual(origins[0], first.origins[0]);
  assert.equal(saves[1].fix, changed.fix);
  assert.notEqual(origins[1].receipt, origins[0].receipt);
});

test("two authorized processes deliver the same first report with one private receipt", async (t) => {
  const { records, deliver } = approved(t);
  await deliver(report, ["claude", "claude"]);
  checkOriginal(records());
});

test("a second approved writer preserves the first writer's saved report and receipt", async (t) => {
  const { records, deliver } = approved(t, ["claude", "codex"]);
  await deliver(report, ["claude"]);
  const first = records();
  checkOriginal(first);
  await deliver(report, ["codex"]);
  assert.deepEqual(records(), first);
});
