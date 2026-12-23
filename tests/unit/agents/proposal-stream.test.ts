import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { test } from "node:test";
import { call, request, wire } from "../mcp/proposal-pipe.ts";

for (const action of ["cancel", "disconnect"]) {
  test(
    "a blocked writer can observe " + action + " before commit",
    async (t) => {
      const worker = new URL(
        "../../../server/agents/proposal-stream.ts",
        import.meta.url,
      );
      // Simulate a held database reservation without polling the main event loop.
      const child = spawn(
        process.execPath,
        [
          "--input-type=module",
          "--eval",
          `
      import { Worker } from "node:worker_threads";
      import { writeSync } from "node:fs";
      const reader = new Worker(new URL(${JSON.stringify(worker.href)}), { execArgv: [] });
      let count = 0;
      reader.on("message", ({cancelled}) => {
        if (++count === 1) {
          writeSync(2, "waiting");
          const deadline = performance.now() + 8000;
          while (Atomics.load(cancelled, 0) === 0 && performance.now() < deadline) {
            Atomics.wait(cancelled, 0, 0, 20);
          }
          if (Atomics.load(cancelled, 0) !== 1) process.exit(2);
        } else if (count !== 2 || Atomics.load(cancelled, 0)) process.exit(3);
        reader.postMessage(null);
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
          ) + wire(call(2)),
        );
      });
      input.write(wire(call(1)));
      assert.deepEqual(await closed, [0, null]);
      if (action === "disconnect") assert.equal(response, "");
      else {
        const reply = JSON.parse(response);
        assert.equal(reply.id, 2);
        assert.equal(reply.result.content[0].type, "text");
      }
    },
  );
}
