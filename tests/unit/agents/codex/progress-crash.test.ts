import { spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "../../sessions/chat.ts";
import { call } from "./demo-call.ts";
import { ask } from "../../../../server/agents/ask/review.ts";

// The actual stdio adapter runs in a disposable child. Substitute only the
// local picker and host check. No installed client or real authorization.
const host = `
import {progress} from "./server/agents/codex/progress.ts";
import {serveResume} from "./server/agents/codex/resume-stdio.ts";
import {identity} from "./server/projects/identity.ts";
const [home,root]=process.argv.slice(1);
let panels=0;
const show=async()=>++panels<=3?0:null;
serveResume(process.stdin,process.stdout,progress(home,identity(root),show,()=>true));
`;
test("an acknowledged draft survives abrupt host exit and a fresh connection cannot reuse its receipt", async (t) => {
  const p = setup(t);
  p.seed();
  function open() {
    const child = spawn(
      process.execPath,
      [
        "--disable-warning=ExperimentalWarning",
        "--input-type=module",
        "--eval",
        host,
        p.home,
        p.repo.root,
      ],
      { env: { PATH: process.env.PATH } },
    );
    const lines = createInterface({ input: child.stdout })[
      Symbol.asyncIterator
    ]();
    const exit = once(child, "exit");
    t.after(async () => {
      if (child.exitCode === null && child.signalCode === null) child.kill();
      await exit;
    });
    let id = 0;
    async function send(name: string, args = {}) {
      const frame = call(
        name,
        ++id,
        "primary",
        { workspaces: { [p.repo.root]: {} }, turn_id: id < 3 ? "one" : "two" },
        args,
      );
      child.stdin.write(JSON.stringify(frame) + "\n");
      const line = await lines.next();
      assert.ok(!line.done);
      const reply = JSON.parse(line.value);
      return JSON.parse(reply.result?.content[0].text ?? "{}");
    }
    return { child, exit, send };
  }
  const first = open();
  assert.match((await first.send("prepare_progress")).number, /^\d{6}$/);
  const start = await first.send("start_progress");
  const reply = await first.send("draft_progress", {
    receipt: start.receipt,
    next: "Recover this step",
  });
  assert.equal(reply.drafted, true);
  first.child.kill("SIGKILL");
  await first.exit;
  const second = open();
  assert.ok(
    !(
      await second.send("draft_progress", {
        receipt: reply.receipt,
        next: "Unapproved",
      })
    ).drafted,
  );
  assert.equal(p.snapshot()[0].version, 1);
  assert.equal(
    ask(p.home, p.repo, (panel) => (panel.title === "Choose one task" ? 2 : 0)),
    "Update saved.",
  );
  const fresh = p.open("claude");
  assert.equal(
    fresh.choose(fresh.list().choices[0].choice).handoff?.next,
    "Recover this step",
  );
});
