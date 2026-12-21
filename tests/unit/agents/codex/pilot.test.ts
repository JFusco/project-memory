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

function launch(t: TestContext, p: ReturnType<typeof lab>["p"]) {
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
  };
  const turn = {
    thread_id: native,
    session_id: native,
    client_type: "desktop_app",
    thread_source: "agent_created_thread",
    turn_trigger: "app_tool_create_thread",
    workspace_kind: "project",
    model: approval.model,
    turn_id: randomUUID(),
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
    { parent_thread_id: "p" },
    { agent_id: "worker" },
    { subagent_id: "s" },
    { turn_id: "" },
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
      /unavailable|required/,
    );
    client.finish();
    assert.equal(pilot.counts().started, 0);
  }
});
