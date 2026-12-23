import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { test } from "node:test";
import { createInterface } from "node:readline";
import { setTimeout } from "node:timers/promises";
import {
  hintContent,
  inventoryHint,
} from "../../../server/mcp/inventory-hint.ts";
import { call as turn, root } from "./codex/demo-call.ts";
import { call, draft, meta, request, wire } from "../mcp/proposal-pipe.ts";

const recall = (id: number) =>
  request(id, "tools/call", { name: inventoryHint.name, _meta: meta });
const worker = new URL(
  "../../../server/agents/proposal-stream.ts",
  import.meta.url,
);

function prepare(id: number) {
  const { params } = turn("prepare_lesson", id, "chat", {}, draft);
  return request(id, "tools/call", {
    ...params,
    _meta: { ...params._meta, ...meta },
  });
}
for (const mode of [false, true, "desktop"] as const) {
  const recallOnly = mode === true;
  const desktop = mode === "desktop";
  const operation = desktop ? prepare : recallOnly ? recall : call;
  for (const action of ["cancel", "disconnect"]) {
    test(
      (desktop ? "Desktop" : recallOnly ? "recall" : "submission") +
        " observes " +
        action +
        " while the host waits",
      async (t) => {
        // Simulate a held database reservation without polling the main event loop.
        const child = spawn(
          process.execPath,
          [
            "--input-type=module",
            "--eval",
            `
      import { Worker } from "node:worker_threads";
      import { writeSync } from "node:fs";
      const reader = new Worker(new URL(${JSON.stringify(worker.href)}), { execArgv: [], workerData: ${JSON.stringify(mode)} });
      let count = 0;
      reader.on("message", (message) => {
        const {cancelled,raw,until}=message;
        if (${desktop} && (Object.keys(message).sort().join() !== "cancelled,raw,until" ||
          !Number.isFinite(until) || until <= performance.now() || until > performance.now()+2500 ||
          JSON.stringify(raw) !== ${JSON.stringify(JSON.stringify({ checkout: root, draft }))})) process.exit(5);
        if (++count === 1) {
          writeSync(2, "waiting");
          const deadline = performance.now() + 8000;
          while (Atomics.load(cancelled, 0) === 0 && performance.now() < deadline) {
            Atomics.wait(cancelled, 0, 0, 20);
          }
          if (Atomics.load(cancelled, 0) !== 1) process.exit(2);
        } else if (count !== 2 || Atomics.load(cancelled, 0)) process.exit(3);
        reader.postMessage(count===1);
      });
      reader.once("exit", code => process.exit(code || (count === ${action === "cancel" ? 2 : 1} ? 0 : 4)));
    `,
          ],
          {
            stdio: ["ignore", "pipe", "pipe", "pipe"],
            env: { PATH: "/usr/bin:/bin", NODE_NO_WARNINGS: "1" },
            timeout: 20000,
          },
        );
        t.after(() => {
          if (child.exitCode === null) child.kill();
        });
        const closed = once(child, "close");
        const input = child.stdio[3]!;
        assert.ok("write" in input);
        input.on("error", () => {});
        let response = "";
        child.stdout!.setEncoding("utf8").on("data", (text) => {
          response += text;
          if (response.includes("\n")) input.end();
        });
        child.stderr!.once("data", (data) => {
          if (String(data) !== "waiting" || action === "disconnect") {
            input.end();
            return;
          }
          input.write(
            wire(
              request(undefined, "notifications/cancelled", { requestId: 1 }),
            ) + wire(operation(2)),
          );
        });
        input.write(wire(operation(1)));
        assert.deepEqual(await closed, [0, null]);
        if (action === "disconnect") assert.equal(response, "");
        else {
          const reply = JSON.parse(response);
          assert.equal(reply.id, 2);
          assert.equal(reply.result.content[0].type, "text");
          if (desktop)
            assert.match(
              reply.result.content[0].text,
              /Delivery is unconfirmed/,
            );
          if (recallOnly)
            assert.deepEqual(reply.result.content, hintContent(false).content);
        }
      },
    );
  }
}

test("startup before the stream worker does not consume the recall budget", async (t) => {
  const child = spawn(
    process.execPath,
    [
      "--input-type=module",
      "--eval",
      `
    import { Worker } from "node:worker_threads";
    import { writeSync } from "node:fs";
    // Simulate a slow launch and join before admitting any request.
    const launch = performance.now();
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 3000);
    const started = performance.now();
    if (started - launch <= 2500) process.exit(2);
    const reader = new Worker(new URL(${JSON.stringify(worker.href)}), {execArgv:[],workerData:true});
    reader.once("message", ({cancelled, until}) => {
      const received = performance.now();
      if (!Number.isFinite(until) || until < started + 2500 ||
          until > received + 2500 || until <= received ||
          Atomics.load(cancelled,0)) process.exit(3);
      reader.postMessage(true);
    });
    reader.once("online", () => writeSync(2, "ready"));
    reader.once("exit", code => process.exit(code));
  `,
    ],
    {
      stdio: ["ignore", "pipe", "pipe", "pipe"],
      env: { PATH: "/usr/bin:/bin", NODE_NO_WARNINGS: "1" },
      timeout: 15000,
    },
  );
  t.after(() => {
    if (child.exitCode === null) child.kill();
  });
  const closed = once(child, "close");
  const input = child.stdio[3]!;
  assert.ok("write" in input);
  input.on("error", () => {});
  let response = "";
  child.stdout!.setEncoding("utf8").on("data", (text) => {
    response += text;
    if (response.includes("\n")) input.end();
  });
  child.stderr!.once("data", (data) => {
    if (String(data) === "ready") input.write(wire(recall(1)));
    else input.end();
  });
  assert.deepEqual(await closed, [0, null]);
  const reply = JSON.parse(response);
  assert.equal(reply.id, 1);
  assert.deepEqual(reply.result.content, hintContent(true).content);
});

test("a held recall times out, drains its late positive and serves the next caller", async (t) => {
  const child = spawn(
    process.execPath,
    [
      "--input-type=module",
      "--eval",
      `
    import { Worker } from "node:worker_threads";
    const reader = new Worker(new URL(${JSON.stringify(worker.href)}), {execArgv:[],workerData:true});
    let count = 0, drained = false;
    reader.on("message", message => {
      const {cancelled, until}=message;
      if (Object.keys(message).sort().join() !== "cancelled,until" ||
          !Number.isFinite(until) || until<=performance.now() ||
          until>performance.now()+2500 || Atomics.load(cancelled,0)) process.exit(2);
      if (++count===1) {
        // Block the host event loop past admission + 2500ms. Only the
        // stream worker can cancel the outstanding call and answer it.
        while (!Atomics.load(cancelled,0) && performance.now()<until+4000)
          Atomics.wait(cancelled,0,0,20);
        if (!Atomics.load(cancelled,0) || performance.now()<until-5) process.exit(3);
        process.stdin.once("data",()=>{
          drained=true;
          reader.postMessage(true);
        });
      } else {
        if(!drained) process.exit(4);
        reader.postMessage(count===2 ? false : count===3 ? {hit:true} : true);
      }
    });
    reader.once("exit",code=>process.exit(code || (count===4?0:5)));
  `,
    ],
    {
      stdio: ["pipe", "pipe", "pipe", "pipe"],
      env: { PATH: "/usr/bin:/bin", NODE_NO_WARNINGS: "1" },
      timeout: 15000,
    },
  );
  t.after(() => {
    if (child.exitCode === null) child.kill();
  });
  const closed = once(child, "close");
  const input = child.stdio[3]!;
  assert.ok("write" in input);
  input.on("error", () => {});
  const lines = createInterface({ input: child.stdout! })[
    Symbol.asyncIterator
  ]();
  async function expectReply(id: number, hit = false) {
    const line = await lines.next();
    assert(!line.done);
    const response = JSON.parse(line.value);
    assert.equal(response.id, id);
    assert.deepEqual(response.result.content, hintContent(hit).content);
  }
  // Both admissions share the blocked interval. Neither can wait for a
  // host acknowledgement, and the expired second call must not run.
  input.write(wire(recall(1)) + wire(recall(2)));
  await expectReply(1);
  await expectReply(2);
  input.write(wire(recall(3)));
  await setTimeout(75);
  child.stdin!.end("release");
  await expectReply(3);
  input.write(wire(recall(4)) + wire(recall(5)));
  await expectReply(4);
  await expectReply(5, true);
  input.end();
  assert.deepEqual(await closed, [0, null]);
});
