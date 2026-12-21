import assert from "node:assert/strict";
import childProcess, {
  type ChildProcess,
  type SpawnOptions,
} from "node:child_process";
import { readFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { PassThrough } from "node:stream";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { serveResume } from "../../../../server/agents/codex/resume-stdio.ts";
import { resumeDemo } from "../../../../server/agents/codex/resume-demo.ts";
import { reviewPanel } from "../../../../server/agents/ask/mac.ts";
import type { Panel } from "../../../../server/agents/ask/review.ts";
import { call, root } from "./demo-call.ts";

async function receive(
  demo: ReturnType<typeof resumeDemo>,
  frame: Record<string, unknown>,
) {
  const reply = await demo.request(frame);
  return reply?.();
}

const start = call("prepare_resume");
const pick = call("resume_example", 2);
function result(reply: unknown) {
  const r = reply as { result: { content: { text: string }[] } };
  return JSON.parse(r.result.content[0].text);
}
const withheld = (reply: unknown) =>
  assert.doesNotMatch(
    JSON.stringify(reply),
    /Inventory totals|Release checklist|nested suites|rollback steps|handoff\\?":/i,
  );

test("the example picker ignores diagnostics and bounds output, exit and cancellation", async (t) => {
  t.mock.property(process, "platform", "darwin");
  const spawn = childProcess.spawn;
  let script: string;
  let child: ChildProcess;
  t.mock.method(
    childProcess,
    "spawn",
    (_path: string, _args: string[], options: SpawnOptions) => {
      assert.deepEqual(options.stdio, ["pipe", "pipe", "ignore"]);
      child = spawn(process.execPath, ["-e", script], options);
      return child;
    },
  );
  t.mock.method(childProcess, "execFile", () => {
    throw Error("Unexpected picker launch");
  });
  syncBuiltinESMExports();
  t.after(() => {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  });
  const panel = {
    title: "Example",
    message: "Choose",
    action: "Resume",
    items: ["One", "Two"],
  };
  const signal = new AbortController().signal;
  for (const [output, expected] of [
    ["process.stderr.write('x'.repeat(2048)); process.stdout.write('1');", 1],
    ["process.stdout.write(' '.repeat(1023) + '1');", 1],
    ["process.stdout.write(' '.repeat(1024) + '1');", null],
    ["process.stdout.write('1'); process.exitCode = 1;", null],
    ["process.stdout.write('cancel');", null],
    ["process.stdout.write('invalid');", null],
  ] as const) {
    script = `process.stdin.resume(); process.stdin.on('end', () => { ${output} });`;
    assert.equal(await reviewPanel(panel, signal), expected, output);
  }
  script =
    "process.stdin.resume(); setTimeout(() => process.stdout.write('1'), 1000);";
  const controller = new AbortController();
  const pending = reviewPanel(panel, controller.signal);
  controller.abort();
  assert.equal(await pending, null);
  assert.equal(child!.signalCode, "SIGKILL");

  t.mock.timers.enable({ apis: ["setTimeout"] });
  const expired = reviewPanel(panel, signal);
  t.mock.timers.tick(120_000);
  assert.equal(await expired, null);
  assert.equal(child!.signalCode, "SIGKILL");
});

test("the explicit skill and demo catalog expose only the two selection steps", async () => {
  const skill = readFileSync("skills/project-memory-demo/SKILL.md", "utf8");
  const policy = readFileSync(
    "skills/project-memory-demo/agents/openai.yaml",
    "utf8",
  );
  assert.match(policy, /^  allow_implicit_invocation: false$/m);
  assert.match(skill, /prepare_resume[\s\S]*number[\s\S]*resume_example/);
  assert.doesNotMatch(skill, /pbcopy|pbpaste|list_tasks|choose_task|autosave/);
  const demo = resumeDemo(root, async () => null);
  const discovery = await receive(demo, { id: 0, method: "tools/list" });
  const tools = (
    discovery as {
      result: {
        tools: { name: string; inputSchema: { properties: object } }[];
      };
    }
  ).result.tools;
  assert.deepEqual(
    tools.map((t) => t.name),
    ["prepare_resume", "resume_example"],
  );
  assert.deepEqual(
    tools.map((t) => t.inputSchema.properties),
    [{}, {}],
  );
  for (const patch of [
    { thread_source: "agent_created_thread" },
    { turn_trigger: "scheduled" },
    { parent_thread_id: "other" },
    { client_type: "cli" },
  ]) {
    const probe = resumeDemo(root, async () => 0);
    assert.equal(
      result(await receive(probe, call("prepare_resume", 1, "chat-a", patch)))
        .status,
      "closed",
    );
    assert.equal(result(await receive(probe, start)).status, "closed");
  }
});

function window() {
  let pending: ((index: number | null) => void) | undefined;
  let view: Panel | undefined;
  const demo = resumeDemo(
    root,
    (panel, signal) =>
      new Promise<number | null>((resolve) => {
        view = panel;
        pending = resolve;
        signal.addEventListener("abort", () => resolve(null), { once: true });
      }),
  );
  return {
    demo,
    panel: () => view,
    select: (index: number | null) => {
      assert.ok(pending);
      pending(index);
    },
  };
}
test("two chats can select in reverse order on separate pipes with identical request IDs", async () => {
  function connect() {
    const picker = window();
    const input = new PassThrough(),
      output = new PassThrough();
    const replies: { id: number }[] = [];
    output
      .setEncoding("utf8")
      .on("data", (line: string) => replies.push(JSON.parse(line)));
    serveResume(input, output, picker.demo);
    return {
      ...picker,
      replies,
      send: (frame: unknown) => input.write(JSON.stringify(frame) + "\n"),
      end() {
        input.end();
        output.end();
      },
    };
  }
  const left = connect(),
    right = connect();
  left.send(start);
  right.send(call("prepare_resume", 1, "chat-b"));
  await setImmediate();
  const [a] = left.replies,
    [b] = right.replies;
  assert.equal(a.id, 1);
  assert.equal(b.id, 1);
  withheld(a);
  withheld(b);
  left.send(pick);
  right.send(call("resume_example", 2, "chat-b"));
  assert.match(result(a).number, /^[0-9]{6}$/);
  assert.ok(left.panel()?.title.includes(result(a).number));
  assert.ok(right.panel()?.title.includes(result(b).number));
  assert.deepEqual(left.panel()?.items, [
    "Inventory totals",
    "Release checklist",
  ]);
  assert.equal(left.panel()?.action, "Resume in this chat");
  assert.equal(left.panel()?.copy, undefined);
  right.select(1);
  await setImmediate();
  assert.deepEqual(left.replies, [a]);
  const r = right.replies[1];
  assert.equal(r.id, 2);
  assert.equal(result(r).handoff.task, "Release checklist");
  assert.doesNotMatch(JSON.stringify(r), /nested suites|Inventory totals/);
  left.select(0);
  await setImmediate();
  const l = left.replies[1];
  assert.equal(l.id, 2);
  assert.equal(result(l).handoff.task, "Inventory totals");
  assert.doesNotMatch(JSON.stringify(l), /rollback steps|Release checklist/);
  left.send(pick);
  await setImmediate();
  left.send(start);
  await setImmediate();
  left.end();
  right.end();
  assert.deepEqual(right.replies, [b, r]);
  assert.equal(left.replies.length, 4);
  withheld(left.replies.slice(2));
  assert.equal(result(left.replies[2]).status, "closed");
  assert.equal(result(left.replies[3]).status, "closed");
});
test("discovery and invalid, automated or redirected calls cannot select a task", async () => {
  const w = window();
  const listed = await receive(w.demo, { id: 0, method: "tools/list" });
  withheld(listed);
  assert.match(JSON.stringify(listed), /prepare_resume/);
  withheld(await receive(w.demo, pick));
  assert.equal(w.panel(), undefined);
  for (const altered of [
    call("resume_example", 2, "other"),
    call("resume_example", 1),
    call("resume_example", 2, "chat-a", { turn_id: "turn-2" }),
    call("resume_example", 2, "chat-a", { agent_id: "worker" }),
    call("resume_example", 2, "chat-a", { model: "other" }),
    call("resume_example", 2, "chat-a", {
      turn_trigger: "app_tool_create_thread",
    }),
    call("resume_example", 2, "chat-a", { workspaces: { "/other": {} } }),
    call("resume_example", 2, "chat-a", { client_type: "cli" }),
    call("resume_example", 2, "chat-a", {}, { index: "0" }),
    call("unknown", 2),
  ]) {
    const trial = window();
    await receive(trial.demo, start);
    withheld(await receive(trial.demo, altered));
    assert.equal(trial.panel(), undefined);
  }
});
test("cancel, disconnect and competing calls retire a pending panel", async () => {
  for (const reason of ["cancel", "disconnect", "competing", "restart"]) {
    const w = window();
    await receive(w.demo, start);
    const loading = receive(w.demo, pick);
    if (reason === "cancel")
      await receive(w.demo, {
        method: "notifications/cancelled",
        params: { requestId: 2 },
      });
    if (reason === "disconnect") w.demo.close();
    if (reason === "restart")
      withheld(await receive(w.demo, call("prepare_resume", 3)));
    if (reason === "competing")
      withheld(await receive(w.demo, call("resume_example", 3, "other")));
    w.select(0);
    withheld(await loading);
    withheld(await receive(w.demo, start));
  }
});
test("discovery can coexist with a pending selection only with a distinct request ID", async () => {
  for (const id of [2, 0, "selection"]) {
    for (const discoveryId of [id, 3]) {
      const w = window();
      await receive(w.demo, start);
      const selection = { ...pick, id };
      const loading = receive(w.demo, selection);
      const listed = await receive(w.demo, {
        id: discoveryId,
        method: "tools/list",
      });
      withheld(listed);
      assert.match(JSON.stringify(listed), /prepare_resume/);
      w.select(0);
      const reply = await loading;
      assert.equal(reply?.id, id);
      if (discoveryId === id) {
        withheld(reply);
        assert.equal(result(reply).status, "closed");
      } else {
        assert.equal(result(reply).handoff.task, "Inventory totals");
      }
      withheld(await receive(w.demo, selection));
      withheld(await receive(w.demo, start));
    }
  }
});
test("an expired offer or selection, dialog failure, cancel or invalid choice returns no handoff", async () => {
  for (const reason of ["before", "during", "failure", null, -1, 2, 0.5]) {
    let now = 0;
    const demo = resumeDemo(
      root,
      async () => {
        if (reason === "during") now = 121000;
        if (reason === "failure") throw Error("Inventory totals");
        return typeof reason === "string" ? 0 : reason;
      },
      () => now,
    );
    await receive(demo, start);
    if (reason === "before") now = 121000;
    withheld(await receive(demo, pick));
    withheld(await receive(demo, pick));
  }
});
