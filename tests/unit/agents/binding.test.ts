import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { connect } from "../../../server/agents/connection.ts";
import { setup } from "../sessions/chat.ts";

function launch(
  t: TestContext,
  project: ReturnType<typeof setup>,
  native: string,
) {
  const { home, repo } = project;
  const peer = spawn(process.execPath, ["-e", "process.stdin.resume()"], {
    env: {},
    cwd: repo.root,
  });
  t.after(async () => {
    if (peer.exitCode === null && peer.signalCode === null) {
      const exit = once(peer, "exit");
      peer.kill();
      await exit;
    }
  });
  const proof = {
    agent: "codex",
    provider: "fixture",
    cwd: repo.root,
    role: "primary",
    mode: "interactive",
    native,
  };
  const live = connect(home, repo, peer, () => proof);
  const send = (name: string, args: Record<string, string> = {}) => {
    const response = live.request(peer, {
      id: 1,
      method: "tools/call",
      params: { name, arguments: args },
    });
    if (
      !response ||
      !("result" in response) ||
      !("content" in response.result) ||
      !response.result.content
    )
      throw Error("Rejected");
    return JSON.parse(response.result.content[0].text);
  };
  return { peer, proof, send };
}

test("a topic switch rejects queued work and stays closed after a reconnect", async (t) => {
  const project = setup(t);
  const { send, peer } = launch(t, project, "original");
  const list = send("list_tasks");
  const bound = send("choose_task", { choice: list.start });
  const update = {
    receipt: bound.receipt,
    title: "Run checks",
    next: "Check one",
  };
  for (const key of ["version", "task", "session", "id"])
    assert.throws(() => send("autosave", { ...update, [key]: "forged" }));
  const saved = send("autosave", update);
  assert.equal(saved.version, 1);
  const before = project.snapshot();
  const late = () =>
    send("autosave", { receipt: saved.receipt, next: "Check two" });
  const queued = Promise.resolve().then(late);
  assert.deepEqual(send("close_memory"), { closed: true });
  await assert.rejects(queued);
  assert.throws(late);
  assert.throws(() => send("list_tasks"));
  assert.throws(() => send("choose_task", { choice: list.start }));
  const finished = once(peer, "exit");
  peer.stdin.end();
  await finished;
  const replacement = launch(t, project, "original");
  assert.throws(() => replacement.send("list_tasks"));
  const next = launch(t, project, "fresh");
  assert.equal(next.send("list_tasks").choices.length, 1);
  assert.deepEqual(project.snapshot(), before);
});

test("the launcher rejects a foreign update and a worker after binding", (t) => {
  const project = setup(t);
  const first = launch(t, project, "primary");
  const second = launch(t, project, "independent");
  const begin = (source: typeof first) =>
    source.send("choose_task", { choice: source.send("list_tasks").start });
  const a = begin(first),
    b = begin(second);
  const one = first.send("autosave", {
    receipt: a.receipt,
    title: "Totals",
    next: "Check one",
  });
  const before = project.snapshot();
  assert.throws(() =>
    second.send("autosave", {
      receipt: one.receipt,
      title: "Totals",
      next: "Foreign",
    }),
  );
  first.proof.role = "worker";
  assert.throws(() =>
    first.send("autosave", { receipt: one.receipt, next: "Invalid" }),
  );
  first.proof.role = "primary";
  assert.throws(() => first.send("list_tasks"));
  assert.deepEqual(project.snapshot(), before);
  second.send("autosave", {
    receipt: b.receipt,
    title: "Totals",
    next: "Separate",
  });
  assert.equal(project.snapshot().length, 2);
});
