import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import {
  closeSync,
  constants,
  mkdtempSync,
  openSync,
  readSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { call, draft, pipe, request, wire } from "../mcp/proposal-pipe.ts";

test("overlapping suggestions get opaque replies without queuing another preview", async (t) => {
  const held = Promise.withResolvers<void>();
  const session = pipe(t, () => held.promise, undefined, "confirm");
  session.input.write(wire(call(1)));
  let overlap;
  try {
    overlap = await session.ask(
      call(2, { ...draft, problem: "Earlier tests failed to report totals" }),
    );
    assert.equal(overlap.id, 2);
    assert.match(overlap.result.content[0].text, /Delivery is unconfirmed/);
  } finally {
    held.resolve();
  }
  await setImmediate();
  assert.deepEqual(session.submitted, [{ ...draft, version: 1 }]);
  assert.deepEqual(JSON.parse(session.replies[1]), { ...overlap, id: 1 });
  // A subsequent user action after the preview closes is still eligible.
  assert.deepEqual(await session.ask(call(3)), { ...overlap, id: 3 });
  assert.equal(session.submitted.length, 2);
});

const worker = new URL(
  "../../../server/agents/proposal-stream.ts",
  import.meta.url,
);
const host = `
  import { Worker } from "node:worker_threads";
  import { writeSync } from "node:fs";
  const reader=new Worker(new URL(${JSON.stringify(worker.href)}),{
    execArgv:[],workerData:"grok-confirm"
  });
  let count=0;
  reader.on("message", ({cancelled})=>{
    if(++count !== 1) process.exit(2);
    writeSync(2,"ready");
    const end=performance.now()+8000;
    while(!Atomics.load(cancelled,0)&&performance.now()<end)
      Atomics.wait(cancelled,0,0,20);
    if(!Atomics.load(cancelled,0)) process.exit(3);
    reader.postMessage(false);
  });
  reader.once("exit",code=>process.exit(code || (count===1?0:4)));
`;

for (const event of ["cancel", "disconnect", "missing pipe"]) {
  test(
    "Grok preview cancellation during a blocked host read via " + event,
    async (t) => {
      const root = mkdtempSync(join(tmpdir(), "grok-cancel-"));
      t.after(() => rmSync(root, { recursive: true, force: true }));
      const name = join(root, "signal");
      execFileSync("mkfifo", [name]);
      const fd = openSync(name, constants.O_RDWR | constants.O_NONBLOCK);
      t.after(() => closeSync(fd));
      const child = spawn(
        process.execPath,
        ["--input-type=module", "--eval", host],
        {
          stdio: [
            "ignore",
            "pipe",
            "pipe",
            "pipe",
            event === "missing pipe" ? "ignore" : fd,
          ],
          env: { PATH: "/usr/bin:/bin", NODE_NO_WARNINGS: "1" },
          timeout: 16000,
        },
      );
      t.after(() => {
        if (child.exitCode === null) child.kill();
      });
      const closed = once(child, "close");
      const input = child.stdio[3]!;
      assert.ok("write" in input);
      input.on("error", () => {});
      const ready = once(child.stderr!, "data");
      const replies = createInterface({ input: child.stdout! })[
        Symbol.asyncIterator
      ]();
      input.write(wire(call(1)));
      assert.equal(String((await Promise.race([ready, closed]))[0]), "ready");
      if (event !== "disconnect") {
        const cancel = wire(
          request(undefined, "notifications/cancelled", { requestId: 1 }),
        );
        input.write(cancel + cancel + wire(call(2)));
        const line = await replies.next();
        assert.ok(!line.done);
        const response = JSON.parse(line.value);
        assert.equal(response.id, 2);
        assert.match(
          response.result.content[0].text,
          /Delivery is unconfirmed/,
        );
      }
      input.end();
      assert.deepEqual(await closed, [0, null]);
      assert.equal((await replies.next()).done, true);
      if (event !== "missing pipe") {
        const signal = Buffer.alloc(2);
        assert.equal(readSync(fd, signal), 1);
        assert.equal(signal[0], 1);
      }
    },
  );
}
