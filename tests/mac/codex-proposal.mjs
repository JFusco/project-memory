import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { read } from "../../server/store/read.ts";
import { hasInbox } from "../../server/store/inbox.ts";
import { fixture } from "../fixture.ts";
import { proofFixture } from "../unit/lessons/proof.ts";
import { call, request, wire } from "../unit/mcp/proposal-pipe.ts";
import { proposalDriver } from "./proposal-driver.mjs";

// Keep discovery and the actual call on one disposable signed connection.
// The fixture delays both native identity checks beyond a socket receive.
export async function slowCodex(bundle) {
  const cleanup = [];
  const context = { after: (fn) => cleanup.push(fn) };
  try {
    const temp = fixture(context, false);
    const project = proofFixture(context);
    const { command, denied } = await proposalDriver(
      bundle,
      temp.root,
      project,
    );
    const { repo, home } = project;
    const child = spawn(command, ["codex-slow"], {
      cwd: repo.root,
      env: { PATH: "/invalid" },
      timeout: 30000,
      killSignal: "SIGKILL",
      stdio: ["pipe", "pipe", "ignore"],
    });
    const closed = once(child, "close");
    child.stdin.on("error", () => {});
    const responses = createInterface({ input: child.stdout })[
      Symbol.asyncIterator
    ]();
    try {
      child.stdin.write(wire(request(2, "tools/list")));
      const list = await responses.next();
      assert(!list.done, "The signed connection closed before discovery");
      const reply = JSON.parse(list.value);
      assert.equal(reply.id, 2);
      assert.deepEqual(
        reply.result.tools.map((t) => t.name),
        ["suggest_lesson"],
      );
      child.stdin.write(wire(call(1)));
      assert.equal((await responses.next()).value, denied.trimEnd());
      child.stdin.end();
      assert((await responses.next()).done);
      assert.deepEqual(await closed, [0, null]);
    } finally {
      if (child.exitCode === null && child.signalCode === null) child.kill();
      await closed;
    }
    const count = read(home, repo.project, ({ db }) =>
      hasInbox(db)
        ? db.prepare("SELECT COUNT(*) AS n FROM lesson_pending").get().n
        : 0,
    );
    assert.equal(count, 1, "No unique draft reached the disposable inbox");
  } finally {
    for (const close of cleanup.reverse()) close();
  }
}
