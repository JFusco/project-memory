import { disable, configure } from "../../../../server/projects/configure.ts";
import { hasDrafts } from "../../../../server/store/drafts.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { setup } from "../../sessions/chat.ts";
import { call } from "./demo-call.ts";
import { ask, type Panel } from "../../../../server/agents/ask/review.ts";
import { progress } from "../../../../server/agents/codex/progress.ts";

type Project = ReturnType<typeof setup>;
function connection(p: Project, consent = true) {
  let now = 0,
    live = true,
    seq = 0;
  let hostChecks = 0;
  let expireAtHostCheck: number | undefined;
  const expire = () => (now = 8 * 3600000);
  const panels: Panel[] = [];
  const link = progress(
    p.home,
    p.repo,
    async (panel) => {
      panels.push(panel);
      if (!consent && panel.action === "Send and allow drafts") return null;
      return 0;
    },
    () => {
      if (++hostChecks === expireAtHostCheck) expire();
      return live;
    },
    () => now,
  );
  const frame = (name: string, args = {}, chat = "primary", patch = {}) =>
    call(
      name,
      ++seq,
      chat,
      {
        workspaces: { [p.repo.root]: {} },
        turn_id: seq <= 2 ? "initial" : "later",
        ...patch,
      },
      args,
    );
  async function send(name: string, args = {}, chat = "primary", patch = {}) {
    const render = await link.request(frame(name, args, chat, patch));
    const reply = render?.() as { result?: { content: { text: string }[] } };
    return JSON.parse(reply?.result?.content[0].text ?? "{}");
  }
  async function start() {
    const offer = await send("prepare_progress");
    assert.match(offer.number, /^\d{6}$/);
    return send("start_progress");
  }
  return {
    link,
    frame,
    start,
    send,
    panels,
    expire,
    expireDuringHostCheck: (offset: number) => {
      expireAtHostCheck = hostChecks + offset;
    },
    disconnect: () => (live = false),
  };
}
test("one deliberate local resume allows quiet drafts across ordinary turns, never automatic replacement", async (t) => {
  const p = setup(t);
  p.seed();
  const before = p.snapshot();
  const c = connection(p);
  const start = await c.start();
  assert.match(start.handoff, /Count is 97/);
  assert.equal(c.panels.at(-1)?.action, "Send and allow drafts");
  const reply = await c.send("draft_progress", {
    receipt: start.receipt,
    next: "Check the second batch",
    decision: "Keep one writer",
    evidence: "Concurrent changes collided",
  });
  assert.equal(reply.drafted, true);
  assert.ok(reply.receipt && reply.receipt !== start.receipt);
  assert.doesNotMatch(JSON.stringify(reply), /Count|writer|batch|Daily/);
  assert.equal(c.panels.length, 3);
  assert.deepEqual(p.snapshot(), before);
  c.link.close();
  const other = p.open("claude");
  assert.equal(
    other.choose(other.list().choices[0].choice).handoff?.next,
    "Count is 97",
  );
  assert.equal(
    ask(p.home, p.repo, (panel) => (panel.title === "Choose one task" ? 2 : 0)),
    "Update saved.",
  );
  const next = p.open("claude");
  const approved = next.choose(next.list().choices[0].choice);
  assert.match(
    JSON.stringify(approved.handoff),
    /Keep one writer.*Concurrent changes collided/,
  );
  assert.equal(approved.handoff?.next, "Check the second batch");
});

test("no task access on discovery, declined consent or unrelated transports", async (t) => {
  const p = setup(t);
  p.seed();
  const before = p.snapshot();
  const c = connection(p, false);
  const tools = await c.link.request({ id: 100, method: "tools/list" });
  assert.match(
    JSON.stringify(tools!()),
    /prepare_progress.*start_progress.*draft_progress.*stop_progress/,
  );
  assert.doesNotMatch(JSON.stringify(tools!()), /Daily totals|Count is 97/);
  assert.equal(c.panels.length, 0);
  assert.deepEqual(await c.start(), { status: "closed" });
  const other = connection(p);
  assert.ok(
    !(await other.send("draft_progress", { receipt: "anything", next: "Run" }))
      .drafted,
  );
  assert.equal(other.panels.length, 0);
  assert.deepEqual(p.snapshot(), before);
});

test("replay, expiry, unrelated turns and a topic switch stop subsequent drafts", async (t) => {
  for (const reason of [
    "replay",
    "expired",
    "chat",
    "worker",
    "workspace",
    "host",
    "model",
    "closed",
    "switch",
    "forged",
    "invalid",
    "cancel",
    "disabled",
    "stale",
  ]) {
    const p = setup(t);
    p.seed();
    const c = connection(p);
    const start = await c.start();
    let receipt = start.receipt;
    if (reason === "replay") {
      const first = await c.send("draft_progress", {
        receipt,
        next: "Keep this",
      });
      assert.ok(first.drafted);
      receipt = first.receipt;
    }
    if (reason === "expired") c.expire();
    if (reason === "host") c.disconnect();
    if (reason === "closed") c.link.close();
    if (reason === "switch")
      assert.equal(
        (await c.send("stop_progress", { receipt })).status,
        "closed",
      );
    if (reason === "cancel")
      await c.link.request({ method: "notifications/cancelled" });
    if (reason === "disabled") {
      p.store(disable);
      configure(p.home, p.repo);
    }
    if (reason === "stale") p.approve("Other current instruction");
    const patch =
      reason === "worker"
        ? { agent_id: "child" }
        : reason === "workspace"
          ? { workspaces: {} }
          : reason === "model"
            ? { model: "other" }
            : {};
    const reply = await c.send(
      "draft_progress",
      {
        receipt: start.receipt,
        next: reason === "invalid" ? "password" : "Drop this",
        ...(reason === "forged" ? { task: "other" } : {}),
      },
      reason === "chat" ? "other" : "primary",
      patch,
    );
    assert.ok(!reply.drafted, reason);
    assert.ok(
      !(await c.send("draft_progress", { receipt, next: "Never retry" }))
        .drafted,
      reason,
    );
    assert.equal(
      p.store((s) => hasDrafts(s.db)),
      reason === "replay",
      reason,
    );
    assert.equal(c.panels.length, 3);
  }
});

test("expiry during the final host check rolls back the draft and closes progress", async (t) => {
  const p = setup(t);
  p.seed();
  const c = connection(p);
  const { receipt } = await c.start();
  assert.ok(receipt);
  // Draft admission, transaction entry, then the final check after staging.
  c.expireDuringHostCheck(3);
  const reply = await c.send("draft_progress", { receipt, next: "Drop this" });
  assert.deepEqual(reply, {});
  assert.equal(
    p.store((s) => hasDrafts(s.db)),
    false,
  );
  assert.deepEqual(
    await c.send("draft_progress", { receipt, next: "Never retry" }),
    { status: "closed" },
  );
});

test("later turns can draft across a commit, with a fresh receipt, until the task changes", async (t) => {
  const p = setup(t);
  p.seed();
  const c = connection(p);
  const first = await c.start();
  const second = await c.send("draft_progress", {
    receipt: first.receipt,
    next: "Before commit",
  });
  p.git("-C", "demo", "commit", "--allow-empty", "-qm", "Changed revision");
  const third = await c.send(
    "draft_progress",
    { receipt: second.receipt, next: "After commit" },
    "primary",
    { turn_id: "third" },
  );
  assert.ok(third.drafted);
  assert.equal(
    p.store(
      (s) =>
        s.db
          .prepare("SELECT count(DISTINCT revision) n FROM handoff_drafts")
          .get()?.n,
    ),
    2,
  );
  assert.equal(c.panels.length, 3);
  p.approve("Other approved next step");
  assert.ok(
    !(await c.send("draft_progress", { receipt: third.receipt, next: "Stale" }))
      .drafted,
  );
});

test("locally authorized drafts have a distinct layout until the last local proposal is gone", async (t) => {
  const p = setup(t);
  p.seed();
  const agent = p.open();
  agent.save(
    agent.choose(agent.list().choices[0].choice).receipt,
    "Verified proposal",
  );
  const marked = () =>
    p.store(
      (s) =>
        !!s.db
          .prepare("SELECT 1 FROM sqlite_schema WHERE name='desktop_progress'")
          .get(),
    );
  assert.equal(marked(), false);
  const c = connection(p);
  const { receipt } = await c.start();
  assert.equal(
    (await c.send("draft_progress", { receipt, next: "Desktop proposal" }))
      .drafted,
    true,
  );
  c.link.close();
  assert.equal(marked(), true);
  assert.equal(
    ask(p.home, p.repo, (panel) => {
      if (panel.title === "Choose one task") return 2;
      if (panel.items) {
        assert.match(panel.items[1], /desktop-progress/);
        return 1;
      }
      return 0;
    }),
    "Draft dismissed.",
  );
  assert.equal(marked(), false);
  assert.equal(
    p.store(
      (s) => s.db.prepare("SELECT count(*) AS n FROM handoff_drafts").get()?.n,
    ),
    1,
  );
});
