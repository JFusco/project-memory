import assert from "node:assert/strict";
import { Ajv2020 } from "ajv/dist/2020.js";
import { saveTools } from "../../../../server/agents/codex/save-proposal.ts";
import { mkdirSync, readFileSync, renameSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import os from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { setup } from "../../sessions/chat.ts";
import { call } from "./demo-call.ts";
import { saveRequest } from "../../../../server/agents/codex/save-request.ts";
import { resumeSaved } from "../../../../server/agents/codex/resume-saved.ts";
import type { Panel } from "../../../../server/agents/ask/review.ts";
import { disable } from "../../../../server/projects/configure.ts";
import { defaultHome } from "../../../../server/privacy/storage.ts";
import { access, policy } from "../../../../server/store/access.ts";

type Project = ReturnType<typeof setup>;
const read = (value: unknown) =>
  JSON.parse(
    (value as { result: { content: { text: string }[] } }).result.content[0]
      .text,
  );
const closed = { status: "closed" };
const draft = { title: "Daily totals", next: "Count both batches" };
function review(
  p: Project,
  decide: (panel: Panel) => number | null = () => 0,
  present = () => true,
  clock = () => 0,
) {
  const panels: Panel[] = [];
  const link = saveRequest(
    p.home,
    p.repo,
    async (panel) => {
      panels.push(panel);
      return decide(panel);
    },
    present,
    clock,
  );
  let id = 0;
  const frame = (
    name: string,
    turn: string,
    args = {},
    chat = "first",
    patch = {},
  ) =>
    call(
      name,
      ++id,
      chat,
      { turn_id: turn, workspaces: { [p.repo.root]: {} }, ...patch },
      args,
    );
  async function prepare(turn: string) {
    const reply = await link.request(frame("prepare_save", turn));
    const result = read(reply!());
    assert.match(result.number, /^\d{6}$/);
    assert.deepEqual(result, { number: result.number });
    return result.number as string;
  }
  async function submit(turn: string, args: object) {
    const number = await prepare(turn);
    const start = panels.length;
    const reply = await link.request(frame("propose_save", turn, args));
    assert.ok(
      panels
        .slice(start)
        .every((panel) => panel.title.endsWith(number) && !panel.copy),
    );
    return read(reply!());
  }
  async function resume() {
    const session = resumeSaved(p.home, p.repo, async () => 0, present, clock);
    const start = await session.request(frame("prepare_resume", "resume"));
    assert.ok(read(start!()).number);
    const send = await session.request(frame("resume_saved", "resume"));
    return read(send!());
  }
  return { panels, link, frame, prepare, submit, resume };
}
function retired(p: Project) {
  assert.equal(
    p.store(
      (s) =>
        s.db
          .prepare(
            "SELECT count(*) n FROM sessions WHERE agent='manual' AND active=1",
          )
          .get()?.n,
    ),
    0,
  );
}

test("even local save approval cannot open an enabled default store", async (t) => {
  const p = setup(t);
  p.seed();
  const before = p.snapshot();
  t.mock.method(os, "homedir", () => p.root);
  syncBuiltinESMExports();
  t.after(() => {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  });
  const home = join(p.root, "Library", "Application Support", "Project Memory");
  assert.equal(defaultHome(), home);
  mkdirSync(dirname(home), { recursive: true, mode: 0o700 });
  renameSync(p.home, home);
  try {
    assert.equal(access(home, p.repo.project, policy).enabled, 1);
    const r = review({ ...p, home });
    assert.deepEqual(
      await r.submit("new", { ...draft, title: "Calendar" }),
      closed,
    );
    assert.deepEqual(
      r.panels.map((panel) => panel.action),
      ["Show tasks"],
    );
    assert.equal(r.panels[0].items, undefined);
    assert.equal(r.panels[0].text, p.repo.root);
  } finally {
    renameSync(home, p.home);
  }
  assert.deepEqual(p.snapshot(), before);
  assert.equal(
    p.store(
      (s) =>
        s.db
          .prepare("SELECT count(*) n FROM sessions WHERE agent='manual'")
          .get()?.n,
    ),
    0,
  );
});

for (const failure of [
  "host lost during rendering",
  "deadline during preparation",
]) {
  test(failure + " retires the offer and allows a fresh turn", async (t) => {
    const p = setup(t);
    let checks = 0;
    let time = 0;
    const r = review(
      p,
      undefined,
      () => {
        checks++;
        if (failure === "deadline during preparation" && checks === 1)
          time = 120000;
        return failure !== "host lost during rendering" || checks !== 2;
      },
      () => time,
    );
    const prepare = await r.link.request(r.frame("prepare_save", "expired"));
    assert.deepEqual(read(prepare!()), closed);
    const propose = await r.link.request(
      r.frame("propose_save", "expired", draft),
    );
    assert.deepEqual(read(propose!()), closed);
    assert.equal(r.panels.length, 0);
    assert.deepEqual(p.snapshot(), []);
    retired(p);
    assert.equal((await r.submit("fresh", draft)).status, "saved");
    assert.deepEqual(
      r.panels.map((panel) => panel.action),
      ["Show tasks", "Review", "Create"],
    );
    assert.equal(p.snapshot()[0].version, 1);
    retired(p);
  });
}

test("an explicit new task can be updated, resumed and saved again across commits", async (t) => {
  const p = setup(t);
  let choice = 0;
  const r = review(p, (panel) => (panel.items ? choice : 0));
  const list = await r.link.request({ method: "tools/list", id: "list" });
  const tools = (list!() as { result: { tools: { name: string }[] } }).result
    .tools;
  assert.deepEqual(
    tools.map((tool) => tool.name),
    ["prepare_save", "propose_save"],
  );
  const created = await r.submit("new", draft);
  assert.deepEqual(created, {
    status: "saved",
    comparison: created.comparison,
  });
  assert.match(created.comparison, /^DS-[a-f0-9]{24}$/);
  assert.equal(r.panels[2].action, "Create");
  const create = r.panels[2];
  assert.doesNotMatch(
    create.title + create.message + create.text,
    /replac|removed|previous next step/i,
  );
  choice = 1;
  const update = await r.submit("second", {
    comparison: created.comparison,
    next: "Check third batch",
    verification: "Two checks",
    interrupted: true,
  });
  assert.equal(update.status, "saved");
  assert.notEqual(update.comparison, created.comparison);
  const loaded = await r.resume();
  assert.equal(loaded.comparison, update.comparison);
  assert.match(loaded.handoff, /Two checks/);
  p.git("-C", "demo", "commit", "--allow-empty", "-qm", "progress");
  const changed = await r.submit("third", {
    comparison: loaded.comparison,
    next: " Verify totals ",
  });
  assert.equal(changed.status, "saved");
  assert.match(
    r.panels.at(-1)!.text!,
    /revision changed[\s\S]*Previous status · interrupted[\s\S]*Removed · verification[\s\S]*Proposed status · ready[\s\S]*next · Verify totals/,
  );
  const same = await r.submit("fourth", {
    comparison: changed.comparison,
    next: "Verify totals",
  });
  assert.deepEqual(same, {
    status: "unchanged",
    comparison: changed.comparison,
  });
  assert.deepEqual(
    await r.submit("stale", {
      comparison: loaded.comparison,
      next: "Lost update",
    }),
    closed,
  );
  assert.equal(p.snapshot()[0].version, 3);
  assert.equal(p.snapshot()[0].claimed, null);
  retired(p);
});

test("flat and grouped handoffs show the same fields and require fresh approval", async (t) => {
  const p = setup(t);
  let choice = 0;
  const r = review(p, (panel) => (panel.items ? choice : 0));
  const schema = new Ajv2020().compile(saveTools[1].inputSchema);
  const skill = readFileSync("skills/project-memory-save/SKILL.md", "utf8");
  const example = /```json\s+([^`]+)```/.exec(skill);
  assert.ok(example);
  const input = JSON.parse(example[1]);
  const { title, decision, next } = input;
  assert.ok(schema(input));
  const grouped = { title, replacement: { decision, next } };
  assert.ok(schema(grouped));
  const first = await r.submit("grouped", grouped);
  assert.equal(first.status, "saved");
  assert.equal(r.panels[2].action, "Create");
  assert.match(r.panels[2].text!, /Check Escape/);
  choice = 1;
  const { comparison } = await r.resume();
  const flat = { comparison, decision, next };
  assert.equal((await r.submit("flat", flat)).status, "unchanged");
  const update = { comparison, replacement: { decision, next: "Check Tab" } };
  assert.ok(schema(update));
  assert.equal((await r.submit("update", update)).status, "saved");
  assert.deepEqual(
    r.panels.map((panel) => panel.action),
    [
      "Show tasks",
      "Review",
      "Create",
      "Show tasks",
      "Review",
      "Save",
      "Show tasks",
      "Review",
      "Save and replace next step",
    ],
  );
  const resumed = await r.resume();
  assert.match(resumed.handoff, /Return focus to the opener[\s\S]*Check Tab/);
  assert.doesNotMatch(resumed.handoff, /Check Escape/);
  assert.deepEqual(await r.submit("stale", update), closed);
  assert.equal(p.snapshot()[0].version, 2);
  retired(p);
});

test("grouped input cannot mix fields, supply authority or skip filtering", async (t) => {
  const p = setup(t);
  const r = review(p);
  const schema = new Ajv2020().compile(saveTools[1].inputSchema);
  const { title, next } = draft;
  const grouped = { title, replacement: { next } };
  const bad = [
    { ...grouped, next },
    { ...grouped, decision: "outside" },
    { ...grouped, comparison: "DS-" + "0".repeat(24) },
    { ...grouped, approve: true },
    { title, replacement: null },
    { title, replacement: { decision: "No next step" } },
    { title, replacement: { next, interrupted: "false" } },
    ...[
      "title",
      "comparison",
      "receipt",
      "approve",
      "replacement",
      "task",
      "path",
      "provider",
      "version",
    ].map((k) => ({ title, replacement: { next, [k]: "extra" } })),
  ];
  for (const [i, value] of bad.entries()) {
    assert.equal(schema(value), false);
    assert.deepEqual(await r.submit("invalid-" + i, value), {
      status: "invalid",
    });
  }
  assert.deepEqual(
    await r.submit("filtered", {
      title,
      replacement: { next, decision: "password test" },
    }),
    { status: "invalid" },
  );
  assert.deepEqual(r.panels, []);
  assert.deepEqual(p.snapshot(), []);
  retired(p);
});

test("a proposal cannot supply authority or invalid fields, even before checkout approval", async (t) => {
  const p = setup(t);
  const r = review(p);
  const bad = [
    { next: "Missing" },
    { ...draft, comparison: "DS-" + "0".repeat(24) },
    { next: "Test", comparison: "PM-" + "0".repeat(24) },
    ...["task", "version", "approve", "receipt", "provider", "path"].map(
      (k) => ({ ...draft, [k]: "extra" }),
    ),
    { ...draft, interrupted: "true" },
    { ...draft, interrupted: 1 },
    { ...draft, title: "Bad!" },
    { ...draft, title: "Calendar review." },
    { ...draft, evidence: null },
    { ...draft, question: "" },
    { ...draft, next: "password test" },
    { ...draft, next: "a".repeat(501) },
  ];
  for (const [i, value] of bad.entries())
    assert.deepEqual(await r.submit("bad-" + i, value), { status: "invalid" });
  assert.equal(r.panels.length, 0);
  assert.deepEqual(p.snapshot(), []);
  retired(p);
  const valid = await r.submit("fresh", {
    title: "Calendar review",
    decision: "Use local dates.",
    next: "Check weekends.",
  });
  assert.equal(valid.status, "saved");
  assert.deepEqual(
    r.panels.map((p) => p.action),
    ["Show tasks", "Review", "Create"],
  );
  assert.match(r.panels[2].text!, /Check weekends\./);
  assert.equal(p.snapshot()[0].version, 1);
  retired(p);
});

test("approval expires, can be withdrawn, and cannot override a concurrent change", async (t) => {
  for (const mode of [
    "Show tasks",
    "Review",
    "Save and replace next step",
    "timeout",
    "host",
    "revision",
    "disable",
    "new version",
    "close",
    "cancel",
  ]) {
    const p = setup(t);
    p.seed();
    let time = 0,
      alive = true;
    const r = review(
      p,
      (panel) => (panel.action === mode ? null : panel.items ? 1 : 0),
      () => alive,
      () => time,
    );
    const { comparison } = await r.resume();
    const before = p.snapshot();
    await r.prepare("change");
    const submit = r.frame("propose_save", "change", {
      comparison,
      next: "Rejected",
    });
    const result = await r.link.request(submit);
    if (mode === "timeout") time = 120000;
    if (mode === "host") alive = false;
    if (mode === "revision")
      p.git("-C", "demo", "commit", "--allow-empty", "-qm", "change");
    if (mode === "disable") p.store(disable);
    if (mode === "close") r.link.close();
    if (mode === "cancel")
      await r.link.request({
        method: "notifications/cancelled",
        params: { requestId: submit.id },
      });
    if (mode === "new version") {
      const c = p.open();
      c.save(c.choose(c.list().choices[0].choice).receipt, "Concurrent");
    }
    const latest = p.snapshot();
    assert.deepEqual(read(result!()), closed, mode);
    assert.deepEqual(p.snapshot(), mode === "new version" ? latest : before);
    retired(p);
  }
});

test("selection must match the reviewed checkout, task and chat", async (t) => {
  const p = setup(t);
  p.seed();
  const r = review(p, (panel) =>
    panel.items ? panel.items.indexOf("Update · Other") : 0,
  );
  const { comparison } = await r.resume();
  p.seed("Other");
  const before = p.snapshot();
  assert.deepEqual(await r.submit("wrong", { comparison, next: "No" }), closed);
  const another = setup(t);
  another.seed();
  const other = review(another, (panel) => (panel.items ? 1 : 0));
  assert.deepEqual(
    await other.submit("wrong", { comparison, next: "No" }),
    closed,
  );
  const mismatch = review(p, (panel) =>
    panel.items ? panel.items.indexOf("Update · Daily totals") : 0,
  );
  const start = await mismatch.link.request(
    mismatch.frame("prepare_save", "another", {}, "second"),
  );
  assert.ok(read(start!()).number);
  const response = await mismatch.link.request(
    mismatch.frame(
      "propose_save",
      "another",
      { comparison, next: "No" },
      "second",
    ),
  );
  assert.deepEqual(read(response!()), closed);
  assert.deepEqual(p.snapshot(), before);
  retired(p);
  retired(another);
});

test("a commit during the last host check rolls back a reviewed replacement", async (t) => {
  const p = setup(t);
  p.seed();
  let checks = 0;
  let finalizing = false;
  const r = review(
    p,
    (panel) => (panel.items ? 1 : 0),
    () => {
      if (finalizing && ++checks === 3)
        p.git(
          "-C",
          "demo",
          "commit",
          "--allow-empty",
          "-qm",
          "concurrent change",
        );
      return true;
    },
  );
  const before = p.snapshot();
  const { comparison } = await r.resume();
  const update = { comparison, next: "Recount both batches" };
  await r.prepare("change");
  const send = await r.link.request(r.frame("propose_save", "change", update));
  finalizing = true;
  assert.deepEqual(read(send!()), closed);
  assert.equal(checks, 3);
  assert.deepEqual(p.snapshot(), before);
  retired(p);
  finalizing = false;
  assert.equal((await r.submit("stable", update)).status, "saved");
  assert.equal(p.snapshot()[0].version, 2);
  retired(p);
});

test("a refused first call retires its turn before a later request ID", async (t) => {
  const p = setup(t);
  const r = review(p);
  for (const name of ["prepare_save", "propose_save"]) {
    const refused = await r.link.request(r.frame(name, name, draft));
    assert.deepEqual(read(refused!()), closed);
    const retry = await r.link.request(r.frame("prepare_save", name));
    assert.deepEqual(read(retry!()), closed);
  }
  assert.deepEqual(r.panels, []);
  assert.deepEqual(p.snapshot(), []);
  assert.equal((await r.submit("fresh", draft)).status, "saved");
  retired(p);
});

test("a full catalog still permits a reviewed update but never offers Create", async (t) => {
  const p = setup(t);
  for (let i = 1; i < 20; i++) p.seed("Example " + i);
  let choice = 0;
  const r = review(p, (panel) => (panel.items ? choice : 0));
  assert.equal((await r.submit("last", draft)).status, "saved");
  const before = p.snapshot();
  assert.equal(before.length, 20);
  const offset = r.panels.length;
  assert.deepEqual(
    await r.submit("full", { ...draft, title: "Extra" }),
    closed,
  );
  assert.deepEqual(
    r.panels.slice(offset).map((panel) => panel.action),
    ["Show tasks", "Review"],
  );
  assert.deepEqual(p.snapshot(), before);
  const { comparison } = await r.resume();
  choice = 1;
  assert.equal(
    (await r.submit("update", { comparison, next: "Count again" })).status,
    "saved",
  );
  retired(p);
});

test("new saves recheck the complete catalog after confirmation", async (t) => {
  const p = setup(t);
  p.seed();
  const r = review(p);
  const fresh = { title: "Other", next: "Open the report" };
  const before = p.snapshot();
  assert.deepEqual(await r.submit("duplicate", draft), closed);
  assert.deepEqual(
    r.panels.map((panel) => panel.action),
    ["Show tasks", "Review"],
  );
  assert.deepEqual(p.snapshot(), before);
  retired(p);
  await r.prepare("new");
  const pending = await r.link.request(r.frame("propose_save", "new", fresh));
  assert.equal(r.panels.at(-1)!.action, "Create");
  const c = p.open();
  c.save(c.choose(c.list().choices[0].choice).receipt, "Updated");
  const changed = p.snapshot();
  assert.deepEqual(read(pending!()), closed);
  assert.deepEqual(p.snapshot(), changed);
  p.seed("Daily totals");
  assert.deepEqual(await r.submit("ambiguous", fresh), closed);
  assert.equal(r.panels.at(-1)!.action, "Show tasks");
  retired(p);
});

test("the next chat sees preserved context unless the operator approves specific removals", async (t) => {
  const p = setup(t);
  const first = p.open("claude");
  const selected = first.choose(first.list().start);
  const original = {
    decision: "Restore focus to the opener",
    evidence: "The dialog loses focus",
    failed: "Focusing the body lost the position",
    verification: "Tab order passed",
    question: "Which browser",
    next: "Verify that Escape restores focus",
  };
  first.session.call("autosave", {
    receipt: selected.receipt,
    title: "Focus return",
    ...original,
  });
  let allowRemoval = false;
  const r = review(p, (panel) => {
    if (panel.items) return 1;
    if (panel.action === "Save and remove" && !allowRemoval) return null;
    return 0;
  });
  const initial = await r.resume();
  const before = p.snapshot();
  for (const next of ["Continue", "Pick up where we left off"]) {
    const resumed = await r.resume();
    assert.deepEqual(
      await r.submit(next, { comparison: resumed.comparison, next }),
      closed,
    );
    const panel = r.panels.at(-1)!;
    assert.equal(panel.action, "Save and remove");
    assert.match(panel.message, /replaces the next step/);
    assert.ok(
      panel.text!.includes(
        `Previous next step · ${original.next}\nProposed next step · ${next}`,
      ),
    );
    for (const key of [
      "decision",
      "evidence",
      "failed",
      "verification",
      "question",
    ])
      assert.ok(panel.message.includes(key));
    assert.deepEqual(p.snapshot(), before);
    assert.deepEqual(await r.resume(), initial);
  }
  const { decision, ...remaining } = original;
  assert.deepEqual(
    await r.submit("omit", { comparison: initial.comparison, ...remaining }),
    closed,
  );
  const removal = r.panels.at(-1)!;
  assert.equal(removal.action, "Save and remove");
  assert.match(removal.text!, /Removed · decision\n/);
  assert.doesNotMatch(
    removal.message + removal.text,
    /replaces the next step|Previous next step/,
  );
  assert.deepEqual(p.snapshot(), before);
  const concise = await r.submit("specific", {
    comparison: initial.comparison,
    ...original,
    next: "Test Escape",
  });
  assert.equal(r.panels.at(-1)!.action, "Save and replace next step");
  const recipient = await r.resume();
  assert.equal(recipient.comparison, concise.comparison);
  assert.match(
    recipient.handoff,
    /Tab order passed[\s\S]*Focusing the body[\s\S]*Test Escape/,
  );
  allowRemoval = true;
  const resolved = await r.submit("resolved", {
    comparison: recipient.comparison,
    decision,
    verification: "Escape returned focus",
    next: "Check Safari",
  });
  assert.equal(resolved.status, "saved");
  const final = await r.resume();
  assert.match(
    final.handoff,
    /Restore focus[\s\S]*Escape returned focus[\s\S]*Check Safari/,
  );
  assert.doesNotMatch(
    final.handoff,
    /Focusing the body|dialog loses focus|Tab order passed/,
  );
  retired(p);
});

test("a narrowed scope and its reason reach the next reader only after approval", async (t) => {
  const p = setup(t);
  let choice = 0;
  let approve = true;
  const r = review(p, (panel) =>
    panel.items ? choice : panel.action === "Show tasks" || approve ? 0 : null,
  );
  const original = {
    decision: "Use one writer for the shared design document",
    evidence: "Brief A assigns both edits to the same design source",
    next: "Check document ownership",
  };
  const { comparison } = await r.submit("create", {
    title: "Writer review",
    ...original,
  });
  choice = 1;
  const before = await r.resume();
  approve = false;
  for (const [i, next] of [
    " Check document ownership ",
    "Check  document ownership",
    "Continue",
    "Verify document ownership",
    "Run tests ".repeat(50),
  ].entries()) {
    assert.deepEqual(
      await r.submit("try-" + i, { comparison, ...original, next }),
      closed,
    );
    const panel = r.panels.at(-1)!;
    const changed = next.trim() !== original.next;
    assert.equal(panel.action, changed ? "Save and replace next step" : "Save");
    assert.equal(panel.text!.includes("Previous next step"), changed);
    if (changed)
      assert.ok(panel.text!.includes("Proposed next step · " + next.trim()));
  }
  const revised = {
    decision: "Use one writer for the checkout",
    evidence: "Brief B replaces A because only repository work remains",
    next: "Check checkout ownership",
  };
  const change = { comparison, ...revised };
  assert.deepEqual(await r.submit("cancel", change), closed);
  const panel = r.panels.at(-1)!;
  assert.equal(panel.action, "Save and replace next step");
  assert.match(
    panel.text!,
    /Previous next step · Check document ownership\nProposed next step · Check checkout ownership/,
  );
  assert.deepEqual(await r.resume(), before);
  approve = true;
  const saved = await r.submit("approve", change);
  assert.equal(saved.status, "saved");
  assert.deepEqual(
    await r.submit("stale", { comparison, ...original }),
    closed,
  );
  const fresh = await r.resume();
  assert.equal(fresh.comparison, saved.comparison);
  for (const value of Object.values(revised))
    assert.ok(fresh.handoff.includes(value));
  for (const value of Object.values(original))
    assert.ok(!fresh.handoff.includes(value));
  retired(p);
});
