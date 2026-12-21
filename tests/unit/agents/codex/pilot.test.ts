import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { test, type TestContext } from "node:test";
import { desktopPilot } from "../../../../server/agents/codex/pilot.ts";
import { totals } from "../../../../server/lessons/evaluation/totals.ts";
import { example } from "../../lessons/fixture.ts";
import { rule, signal } from "../../lessons/proof.ts";
import { lab, host } from "../learning-peer.ts";

type UserTurn = { source: string; trigger: string; id: string };
function launch(
  t: TestContext,
  p: ReturnType<typeof lab>["p"],
  userTurn?: UserTurn,
) {
  const peer = spawn(process.execPath, ["-e", "process.stdin.resume()"], {
    env: {},
    cwd: p.repo.root,
  });
  t.after(async () => {
    if (peer.exitCode === null && peer.signalCode === null) {
      const exit = once(peer, "exit");
      peer.kill();
      await exit;
    }
  });
  const native = randomUUID();
  const approval = {
    native,
    agent: "codex-desktop",
    cwd: p.repo.root,
    provider: "fixture",
    model: "pilot-model",
    mode: "interactive",
    role: "primary",
    userTurn,
  };
  const turn = {
    thread_id: native,
    session_id: native,
    client_type: "desktop_app",
    thread_source: userTurn?.source ?? "agent_created_thread",
    turn_trigger: userTurn?.trigger ?? "app_tool_create_thread",
    workspace_kind: "project",
    model: approval.model,
    turn_id: userTurn?.id ?? randomUUID(),
    workspaces: { [p.repo.root]: {} },
  };
  const meta = {
    threadId: native,
    sessionId: native,
    "x-codex-turn-metadata": turn,
  };
  const counts = totals(p.repo.project, rule);
  const open = () =>
    desktopPilot(
      p.home,
      p.repo,
      peer,
      (source) => (source === peer ? approval : undefined),
      host,
      counts,
    );
  function start() {
    const { request, finish } = open();
    function call(name: string, args: unknown = {}, metadata: unknown = meta) {
      const response = request({
        method: "tools/call",
        id: 1,
        params: { name, arguments: args, _meta: metadata },
      });
      if (
        !response ||
        !("result" in response) ||
        !("content" in response.result) ||
        !response.result.content
      )
        throw Error("Rejected");
      return JSON.parse(response.result.content[0].text);
    }
    return { call, finish, request };
  }
  return { approval, meta, turn, counts, start };
}

test("a supervised Desktop reader starts fresh beside a lone task and recalls only after saving", (t) => {
  const { p, opt, open } = lab(t);
  opt();
  p.allow("codex-desktop");
  const writer = open("codex", host);
  writer.save(writer.fresh().receipt);
  assert.equal(writer.call("report_lesson", example).status, "candidate");
  const [before] = p.snapshot();
  const { start, counts } = launch(t, p);
  const reader = start();
  assert.ok(reader.request({ method: "initialize", id: 1, params: {} }));
  const list = reader.call("list_tasks");
  assert.equal(list.choices.length, 1);
  const fresh = reader.call("choose_task", { choice: list.start });
  assert.equal(fresh.handoff, null);
  assert.deepEqual(reader.call("recall_lessons", signal).hints, []);
  assert.equal(counts().started, 0);
  assert.ok(
    reader.call("autosave", {
      receipt: fresh.receipt,
      title: "Review design",
      next: "Confirm import totals",
    }).saved,
  );
  assert.deepEqual(reader.call("recall_lessons", signal).hints, [rule.hint]);
  reader.finish();
  assert.equal(counts().returnOnly.unknown, 1);
  assert.equal(counts().consulted, 1);
  assert.equal(counts().matched, 1);
  assert.throws(() => reader.call("recall_lessons", signal), /Desktop call/);
  assert.deepEqual(
    p.snapshot().find((row) => row.task === before.task),
    before,
  );
});

test("Desktop refuses mismatched chat, worker, trigger, model or checkout, then stays closed", (t) => {
  const { p, opt } = lab(t);
  opt();
  p.allow("codex-desktop");
  p.seed();
  type Pilot = ReturnType<typeof launch>;
  const cases: ((pilot: Pilot) => unknown)[] = [
    () => null,
    () => ({}),
    ({ meta }) => ({ ...meta, threadId: "different" }),
    ({ meta }) => ({ ...meta, sessionId: "different" }),
    ({ meta }) => ({ ...meta, parentThreadId: "p" }),
    ({ meta }) => ({ ...meta, agentId: "a" }),
    ({ meta }) => ({ ...meta, subagentId: "s" }),
  ];
  for (const patch of [
    { thread_id: "different" },
    { session_id: "different" },
    { client_type: "cli" },
    { thread_source: "subagent" },
    { turn_trigger: "scheduled" },
    { workspace_kind: "other" },
    { parent_thread_id: "p" },
    { agent_id: "worker" },
    { subagent_id: "s" },
    { turn_id: "" },
    { turn_id: " padded " },
    { turn_id: 123 },
    { turn_id: "x".repeat(129) },
    { workspaces: { [p.repo.root]: false } },
    { model: "other" },
    { workspaces: { "/elsewhere": {} } },
    { workspaces: { [p.repo.root]: {}, "/second": {} } },
  ])
    cases.push(({ meta, turn }) => ({
      ...meta,
      "x-codex-turn-metadata": { ...turn, ...patch },
    }));
  for (const change of cases) {
    const pilot = launch(t, p);
    const client = pilot.start();
    const altered = change(pilot);
    assert.throws(() => client.call("list_tasks", {}, altered), /Desktop call/);
    assert.throws(() => client.call("list_tasks"), /Desktop call/);
    client.finish();
    assert.equal(pilot.counts().started, 0);
  }
});

test("a trusted launcher and a separate Desktop grant remain necessary at every operation", (t) => {
  const { p, opt } = lab(t);
  opt();
  const cli = launch(t, p);
  cli.approval.agent = "codex";
  assert.throws(() => cli.start(), /Desktop launch/);
  const noGrant = launch(t, p).start();
  assert.throws(() => noGrant.call("list_tasks"), /Permission unavailable/);
  p.allow("codex-desktop");
  p.seed();
  for (const change of ["turn", "model", "worker", "grant"]) {
    const pilot = launch(t, p);
    const client = pilot.start();
    const [offered] = client.call("list_tasks").choices;
    if (change === "model") pilot.approval.model = "other";
    if (change === "worker") pilot.approval.role = "worker";
    if (change === "grant") p.allow("codex-desktop", false);
    if (change === "turn") pilot.turn.turn_id = randomUUID();
    assert.throws(
      () => client.call("choose_task", { choice: offered.choice }),
      change === "turn"
        ? /Desktop call unavailable/
        : change === "grant"
          ? /Permission unavailable/
          : /Interactive connection required/,
    );
    client.finish();
    assert.equal(pilot.counts().started, 0);
  }
});

// Authorization is supplied separately from the incoming metadata.
const submission = () => ({
  source: "user",
  trigger: "composer",
  id: randomUUID(),
});

test("an independently confirmed later turn can recall on the same task without another save", (t) => {
  const { p, opt, open } = lab(t);
  opt();
  p.allow("codex-desktop");
  const writer = open("codex", host);
  writer.save(writer.fresh().receipt);
  assert.equal(writer.call("report_lesson", example).status, "candidate");
  p.seed("Coverage inventory");
  const initial = p.snapshot();
  const pilot = launch(t, p, submission());
  const reader = pilot.start();
  const list = reader.call("list_tasks");
  const task = list.choices.find(
    (row: { title: string }) => row.title === "Coverage inventory",
  );
  assert.ok(reader.call("choose_task", { choice: task.choice }).handoff);
  assert.equal(pilot.counts().started, 1);
  const later = submission();
  pilot.approval.userTurn = later;
  pilot.turn.turn_id = later.id;
  assert.ok(reader.request({ method: "tools/list", id: 2, params: {} }));
  assert.deepEqual(reader.call("recall_lessons", signal).hints, [rule.hint]);
  reader.finish();
  assert.equal(pilot.counts().matched, 1);
  assert.equal(pilot.counts().returnOnly.unknown, 1);
  assert.deepEqual(p.snapshot(), initial);
});

test("ordinary calls require current independent approval and cannot return to an earlier turn", (t) => {
  const { p, opt } = lab(t);
  opt();
  p.allow("codex-desktop");
  p.seed();
  for (const change of [
    "replay",
    "stale",
    "withdrawn",
    "source",
    "trigger",
    "unapproved",
  ]) {
    const first = submission();
    const pilot = launch(t, p, first);
    const reader = pilot.start();
    const [task] = reader.call("list_tasks").choices;
    const second = submission();
    if (change === "replay") {
      pilot.approval.userTurn = second;
      pilot.turn.turn_id = second.id;
      assert.ok(reader.call("choose_task", { choice: task.choice }).handoff);
      pilot.approval.userTurn = first;
      pilot.turn.turn_id = first.id;
      assert.throws(
        () => reader.call("recall_lessons", signal),
        /Desktop call unavailable/,
      );
    } else {
      if (change === "unapproved") pilot.turn.turn_id = second.id;
      if (change === "stale") pilot.approval.userTurn = second;
      if (change === "withdrawn") pilot.approval.userTurn = undefined;
      if (change === "source")
        first.source = pilot.turn.thread_source = "agent_created_thread";
      if (change === "trigger")
        first.trigger = pilot.turn.turn_trigger = "app_tool_send_message";
      assert.throws(
        () => reader.call("choose_task", { choice: task.choice }),
        change === "source" || change === "trigger"
          ? /Desktop call unavailable/
          : /Interactive connection required/,
      );
      assert.equal(pilot.counts().started, 0);
    }
    pilot.approval.userTurn = first;
    assert.throws(() => reader.call("list_tasks"), /unavailable/);
    reader.finish();
    assert.equal(pilot.counts().completed, 0);
  }
});

test("discovery rejects missing, malformed and retired approvals before changing turns", (t) => {
  const { p, opt } = lab(t);
  opt();
  p.allow("codex-desktop");
  p.seed();
  for (const change of ["retired", "missing", "blank"]) {
    const first = submission();
    const pilot = launch(t, p, first);
    const reader = pilot.start();
    const discover = () =>
      reader.request({ method: "tools/list", id: 3, params: {} });
    const [task] = reader.call("list_tasks").choices;
    assert.ok(reader.call("choose_task", { choice: task.choice }).handoff);
    pilot.approval.userTurn = submission();
    assert.ok(discover());
    if (change === "retired") pilot.approval.userTurn = first;
    if (change === "missing") pilot.approval.userTurn = undefined;
    if (change === "blank") pilot.approval.userTurn = { ...first, id: "  " };
    assert.throws(discover, /Desktop call unavailable/);
    pilot.approval.userTurn = submission();
    assert.throws(discover, /Desktop call unavailable/);
    reader.finish();
    assert.equal(pilot.counts().completed, 0);
  }
});

test("only ordinary user submissions with a valid ID can enter the ordinary route", (t) => {
  const { p } = lab(t);
  for (const patch of [
    { source: "agent_created_thread" },
    { trigger: "app_tool_create_thread" },
    { trigger: "scheduled" },
    { source: "worker" },
    { id: " padded " },
    { id: "x".repeat(129) },
    { id: "" },
  ]) {
    const pilot = launch(t, p, { ...submission(), ...patch });
    assert.throws(() => pilot.start(), /Desktop submission required/);
  }
});

test("a later approved answer without tool traffic counts as a completed miss", (t) => {
  const { p, opt } = lab(t);
  opt();
  p.allow("codex-desktop");
  p.seed();
  for (const ending of ["approved", "withdrawn", "retired", "wrong trigger"]) {
    const first = submission();
    const pilot = launch(t, p, first);
    const reader = pilot.start();
    const [task] = reader.call("list_tasks").choices;
    assert.ok(reader.call("choose_task", { choice: task.choice }).handoff);
    assert.equal(pilot.counts().started, 1);
    pilot.approval.userTurn = submission();
    if (ending === "withdrawn") pilot.approval.userTurn = undefined;
    if (ending === "wrong trigger")
      pilot.approval.userTurn = { ...submission(), trigger: "scheduled" };
    if (ending === "retired") {
      assert.ok(reader.request({ method: "tools/list", id: 2, params: {} }));
      pilot.approval.userTurn = first;
    }
    reader.finish();
    reader.finish();
    const result = pilot.counts();
    assert.equal(result.started, 1);
    assert.equal(result.completed, ending === "approved" ? 1 : 0, ending);
    assert.equal(result.consulted, 0);
    assert.equal(result.matched, 0);
    assert.equal(result.neither.unknown, result.completed);
  }
});
