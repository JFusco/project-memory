import assert from "node:assert/strict";
import { PassThrough, Writable } from "node:stream";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { setup } from "../../sessions/chat.ts";
import { call } from "./demo-call.ts";
import { saveRequest } from "../../../../server/agents/codex/save-request.ts";
import { serveResume } from "../../../../server/agents/codex/resume-stdio.ts";

function frames(root: string) {
  return (id: number, turn: string, patch = {}, chat = "chat") =>
    call(
      id % 2 ? "prepare_save" : "propose_save",
      id,
      chat,
      { turn_id: turn, workspaces: { [root]: {} }, ...patch },
      id % 2 ? {} : { title: "Calendar", next: "Review dates" },
    );
}

function activeManual(p: ReturnType<typeof setup>) {
  return p.store(
    (s) =>
      s.db
        .prepare(
          "SELECT COUNT(*) n FROM sessions WHERE active=1 AND agent='manual'",
        )
        .get()?.n,
  );
}

test("reject mismatched client, delegated calls, reused turns and IDs before a save", async (t) => {
  const p = setup(t);
  const frame = frames(p.repo.root);
  let opened = 0;
  const link = saveRequest(
    p.home,
    p.repo,
    async () => {
      opened++;
      return 0;
    },
    () => true,
  );
  let id = 1;
  for (const patch of [
    { client_type: "cli" },
    { thread_source: "worker" },
    { parent_thread_id: "parent" },
    { agent_id: "agent" },
    { subagent_id: "worker" },
    { workspaces: { other: {} } },
    { workspaces: { [p.repo.root]: {}, other: {} } },
    { turn_trigger: "scheduled" },
    { session_id: "different" },
  ]) {
    const result = await link.request(frame(id, "turn", patch));
    assert.match(JSON.stringify(result!()), /closed/);
    id += 2;
  }
  const prepare = await link.request(frame(id, "turn", { extra: "ok" }));
  assert.match(JSON.stringify(prepare!()), /number/);
  const mismatch = await link.request(frame(id + 1, "turn", {}, "other"));
  assert.match(JSON.stringify(mismatch!()), /closed/);
  for (const replay of [
    frame(id + 3, "turn"),
    frame(id + 4, "turn", {}, "other"),
    frame(id, "later"),
    frame(id + 2, "turn"),
    frame(id + 5, "out-of-order"),
    frame(id + 6, "out-of-order"),
    frame(id + 6, "refused"),
    frame(id + 8, "refused"),
  ]) {
    const result = await link.request(replay);
    assert.match(JSON.stringify(result!()), /closed/);
  }
  assert.equal(opened, 0);
  assert.deepEqual(p.snapshot(), []);
  const fresh = await link.request(frame(id + 10, "fresh", {}, "other"));
  assert.match(JSON.stringify(fresh!()), /number/);
  const saved = await link.request(frame(id + 11, "fresh", {}, "other"));
  assert.match(JSON.stringify(saved!()), /saved/);
  assert.equal(opened, 3);
  assert.equal(p.snapshot().length, 1);
  assert.equal(p.snapshot()[0].version, 1);
  assert.equal(activeManual(p), 0);
});

test("an early cross-chat refusal retains the original pending tool guard", async (t) => {
  const p = setup(t);
  const frame = frames(p.repo.root);
  const input = new PassThrough();
  const replies: string[] = [];
  const output = new Writable({
    write(bytes, _encoding, done) {
      replies.push(bytes.toString());
      done();
    },
  });
  const review = Promise.withResolvers<number>();
  t.after(() => {
    input.destroy();
    output.destroy();
    review.resolve(0);
  });
  const actions: string[] = [];
  const link = saveRequest(
    p.home,
    p.repo,
    async (panel) => {
      actions.push(panel.action);
      return actions.length === 3 ? review.promise : 0;
    },
    () => true,
  );
  serveResume(input, output, link);
  const send = (message: object) => input.write(JSON.stringify(message) + "\n");
  send(frame(1, "first"));
  await setImmediate();
  assert.match(replies[0], /number/);
  send(frame(2, "first"));
  await setImmediate();
  const original = ["Show tasks", "Review", "Create"];
  assert.deepEqual(actions, original);
  assert.equal(replies.length, 1);
  assert.equal(activeManual(p), 1);

  send(frame(3, "second", {}, "other"));
  await setImmediate();
  assert.deepEqual(
    replies.map((line) => JSON.parse(line).id),
    [1, 3],
  );
  assert.match(replies[1], /closed/);
  send(frame(5, "third", {}, "other"));
  await setImmediate();
  assert.deepEqual(
    replies.map((line) => JSON.parse(line).id),
    [1, 3, 5],
  );
  assert.match(replies[2], /closed/);
  assert.doesNotMatch(replies[1] + replies[2], /number/);
  assert.deepEqual(actions, original);
  assert.deepEqual(p.snapshot(), []);
  assert.equal(activeManual(p), 0);

  review.resolve(0);
  await setImmediate();
  assert.deepEqual(
    replies.map((line) => JSON.parse(line).id),
    [1, 3, 5, 2],
  );
  assert.match(replies[3], /closed/);
  assert.deepEqual(p.snapshot(), []);
  send(frame(7, "fresh", {}, "other"));
  await setImmediate();
  assert.match(replies[4], /number/);
  send(frame(8, "fresh", {}, "other"));
  await setImmediate();
  assert.deepEqual(
    replies.map((line) => JSON.parse(line).id),
    [1, 3, 5, 2, 7, 8],
  );
  assert.match(replies[5], /saved/);
  assert.deepEqual(actions, [...original, ...original]);
  assert.equal(p.snapshot().length, 1);
  assert.equal(p.snapshot()[0].version, 1);
  assert.equal(activeManual(p), 0);
});

test("preparation cancellation matches only a pending reply write", async (t) => {
  const p = setup(t);
  const frame = frames(p.repo.root);
  const input = new PassThrough();
  const replies: string[] = [];
  let release: (() => void) | undefined;
  const output = new Writable({
    write(bytes, _encoding, done) {
      const line = bytes.toString();
      replies.push(line);
      if (JSON.parse(line).id === 1) release = done;
      else done();
    },
  });
  t.after(() => {
    input.destroy();
    output.destroy();
  });
  let opened = 0;
  serveResume(
    input,
    output,
    saveRequest(
      p.home,
      p.repo,
      async () => {
        opened++;
        return 0;
      },
      () => true,
    ),
  );
  const send = (message: object) => input.write(JSON.stringify(message) + "\n");
  const cancel = (requestId: number) =>
    send({ method: "notifications/cancelled", params: { requestId } });
  send(frame(1, "pending"));
  await setImmediate();
  assert.match(replies[0], /number/);
  assert.ok(release);
  cancel(1);
  await setImmediate();
  release();
  await setImmediate();
  send(frame(2, "pending"));
  await setImmediate();
  assert.match(replies[1], /closed/);
  assert.equal(opened, 0);
  assert.deepEqual(p.snapshot(), []);

  send(frame(3, "completed"));
  await setImmediate();
  assert.match(replies[2], /number/);
  cancel(3);
  send(frame(4, "completed"));
  await setImmediate();
  assert.deepEqual(
    replies.map((line) => JSON.parse(line).id),
    [1, 2, 3, 4],
  );
  assert.match(replies[3], /saved/);
  assert.equal(opened, 3);
  assert.equal(p.snapshot().length, 1);
  assert.equal(p.snapshot()[0].version, 1);
  assert.equal(activeManual(p), 0);
});

for (const fault of [
  "overlap",
  "malformed",
  "invalid method",
  "oversized",
  "duplicate",
  "duplicate tool",
  "disconnect",
  "cancel",
  "lost reply",
]) {
  test("save transport handles " + fault, async (t) => {
    const p = setup(t);
    const frame = frames(p.repo.root);
    const input = new PassThrough();
    const replies: string[] = [];
    let release: (() => void) | undefined;
    const output = new Writable({
      write(bytes, _encoding, done) {
        const line = bytes.toString();
        if (fault === "lost reply" && line.includes("saved"))
          return done(Error("lost"));
        replies.push(line);
        if (JSON.parse(line).id === 20) release = done;
        else done();
      },
    });
    t.after(() => {
      input.destroy();
      output.destroy();
    });
    let opened = 0;
    const link = saveRequest(
      p.home,
      p.repo,
      async () => {
        opened++;
        return 0;
      },
      () => true,
    );
    serveResume(input, output, link);
    const send = (message: object) =>
      input.write(JSON.stringify(message) + "\n");
    send(frame(1, "first"));
    await setImmediate();
    assert.match(replies[0], /number/);
    send({ method: "ping", id: 20 });
    send(frame(2, "first"));
    await setImmediate();
    assert.deepEqual(p.snapshot(), []);
    assert.ok(release);
    assert.equal(activeManual(p), 1);
    if (fault === "disconnect") input.end();
    if (fault === "overlap") send(frame(3, "second"));
    if (fault === "duplicate") send({ method: "ping", id: 2 });
    if (fault === "duplicate tool")
      send({ ...frame(3, "second", {}, "other"), id: 2 });
    if (fault === "malformed") input.write("!\n");
    if (fault === "invalid method") send({ method: 7 });
    if (fault === "oversized")
      send({ method: "ping", text: "x".repeat(32768) });
    if (fault === "cancel")
      send({ method: "notifications/cancelled", params: { requestId: 2 } });
    await setImmediate();
    release();
    await setImmediate();
    assert.ok(replies.every((line) => !line.includes("saved")));
    if (["malformed", "invalid method", "oversized"].includes(fault))
      assert.equal(JSON.parse(replies.at(-1)!).error.code, -32700);
    if (fault === "lost reply") {
      assert.equal(p.snapshot()[0].version, 1);
      assert.equal(p.snapshot().length, 1);
      return;
    }
    assert.deepEqual(p.snapshot(), []);
    assert.equal(activeManual(p), 0);
    if (fault === "disconnect") {
      assert.equal(replies.length, 2);
      return;
    }
    if (fault === "duplicate tool") {
      assert.deepEqual(
        replies.map((line) => JSON.parse(line).id),
        [1, 20, 2],
      );
      assert.match(replies[2], /closed/);
      assert.equal(opened, 3);
      send(frame(3, "second", {}, "other"));
      await setImmediate();
      assert.deepEqual(
        replies.map((line) => JSON.parse(line).id),
        [1, 20, 2, 3],
      );
      assert.match(replies[3], /closed/);
      assert.equal(opened, 3);
      assert.deepEqual(p.snapshot(), []);
      assert.equal(activeManual(p), 0);
    }
    send(frame(5, "third"));
    await setImmediate();
    assert.match(replies.at(-1)!, /number/);
    send({ method: "notifications/cancelled", params: { requestId: 2 } });
    send(frame(6, "third"));
    await setImmediate();
    assert.match(replies.at(-1)!, /saved/);
    assert.equal(p.snapshot().length, 1);
    assert.equal(p.snapshot()[0].version, 1);
    assert.equal(opened, 6);
    assert.equal(activeManual(p), 0);
  });
}
