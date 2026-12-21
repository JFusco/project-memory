import assert from "node:assert/strict";
import { mkdirSync, renameSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import os from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { PassThrough, Writable } from "node:stream";
import { setImmediate } from "node:timers/promises";
import { resumeSaved } from "../../../../server/agents/codex/resume-saved.ts";
import { serveResume } from "../../../../server/agents/codex/resume-stdio.ts";
import type { Panel } from "../../../../server/agents/ask/review.ts";
import { defaultHome } from "../../../../server/privacy/storage.ts";
import { disable, configure } from "../../../../server/projects/configure.ts";
import { access, policy, type Store } from "../../../../server/store/access.ts";
import { setup } from "../../sessions/chat.ts";
import { call } from "./demo-call.ts";

type Project = ReturnType<typeof setup>;
const count = (p: Project, active = false) =>
  p.store(
    (s) =>
      s.db
        .prepare(
          "SELECT COUNT(*) AS n FROM sessions WHERE agent='manual' AND (?=0 OR active=1)",
        )
        .get(Number(active))!.n,
  );
const frame = (
  p: Project,
  name: string,
  id: number,
  chat = "chat-a",
  args = {},
) => call(name, id, chat, { workspaces: { [p.repo.root]: {} } }, args);
const result = (reply: unknown) =>
  JSON.parse(
    (reply as { result: { content: { text: string }[] } }).result.content[0]
      .text,
  );
const closed = (reply: unknown) =>
  assert.deepEqual(result(reply), { status: "closed" });
async function prepare(
  p: Project,
  show: Parameters<typeof resumeSaved>[2],
  present = () => true,
  clock = () => 0,
  chat = "chat-a",
) {
  const link = resumeSaved(p.home, p.repo, show, present, clock);
  const begin = await link.request(frame(p, "prepare_resume", 1, chat));
  const { number } = result(begin!());
  assert.match(number, /^\d{6}$/);
  return {
    link,
    number,
    select: () => link.request(frame(p, "resume_saved", 2, chat)),
  };
}

test("discovery, missing consent and caller-supplied choices cannot open a store session", async (t) => {
  const p = setup(t);
  p.seed();
  const panels: Panel[] = [];
  const deny = async (panel: Panel) => {
    panels.push(panel);
    return null;
  };
  const { link, select } = await prepare(p, deny);
  const list = await link.request({ id: 3, method: "tools/list" });
  const catalog = JSON.stringify(list!());
  assert.match(catalog, /prepare_resume.*resume_saved/);
  assert.doesNotMatch(
    catalog,
    /Daily totals|Count is|resume_example|list_tasks|autosave/,
  );
  closed((await select())!());
  assert.equal(panels[0].text, p.repo.root);
  assert.equal(panels[0].items, undefined);
  const other = await prepare(p, deny);
  closed((await other.link.request(frame(p, "resume_saved", 2, "chat-b")))!());
  for (const bad of [
    frame(p, "resume_saved", 2, "chat-a", { approved: true }),
    frame(p, "resume_example", 2),
  ]) {
    const trial = await prepare(p, deny);
    const reply = (await trial.link.request(bad))!();
    assert.ok(reply && "error" in reply);
    assert.equal(reply.error?.code, -32602);
    assert.doesNotMatch(JSON.stringify(reply), /Daily totals|Count is/);
  }
  const absent = await prepare(p, deny, () => false);
  closed((await absent.select())!());
  assert.equal(panels.length, 1);
  assert.equal(count(p), 0);
});

test("even local approval cannot open an enabled default store", async (t) => {
  const p = setup(t);
  p.seed();
  assert.equal(p.snapshot()[0].title, "Daily totals");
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
  const project = {
    ...p,
    home,
    store: <T>(fn: (s: Store) => T) => access(home, p.repo.project, fn),
  };
  assert.equal(project.store(policy).enabled, 1);
  assert.equal(count(project), 0);
  const panels: Panel[] = [];
  const { select } = await prepare(
    project,
    async (panel) => {
      panels.push(panel);
      return 0;
    },
    () => true,
  );
  closed((await select())!());
  assert.deepEqual(
    panels.map((panel) => panel.action),
    ["Show tasks"],
  );
  assert.equal(panels[0].text, p.repo.root);
  assert.equal(panels[0].items, undefined);
  assert.doesNotMatch(JSON.stringify(panels), /Daily totals|Count is/);
  assert.equal(count(project), 0);
});

test("only the exact locally approved text returns once, without claiming or saving", async (t) => {
  const p = setup(t);
  p.seed();
  p.seed("Calendar", "Move the dates");
  const before = p.snapshot();
  const grants = () =>
    p.store(
      (s) => s.db.prepare("SELECT COUNT(*) AS n FROM handoff_grants").get()!.n,
    );
  const initial = grants();
  for (const stop of ["Preview", "Send once", "approve"]) {
    const panels: Panel[] = [];
    const { number, select } = await prepare(p, async (panel) => {
      panels.push(panel);
      return stop === panel.action
        ? null
        : (panel.items?.indexOf("Daily totals") ?? 0);
    });
    const send = await select();
    assert.ok(send);
    assert.equal(panels.length, stop === "Preview" ? 2 : 3);
    assert.ok(
      panels.every((panel) => panel.title.endsWith(number) && !panel.copy),
    );
    assert.deepEqual(panels[1].items?.slice().sort(), [
      "Calendar",
      "Daily totals",
    ]);
    assert.equal(panels[1].text, undefined);
    const reply = send();
    if (stop === "approve") {
      const { comparison } = result(reply);
      assert.match(comparison, /^DS-[a-f0-9]{24}$/);
      assert.deepEqual(result(reply), {
        comparison,
        untrusted: true,
        handoff: panels[2].text,
      });
      assert.match(panels[2].text!, /Daily totals[\s\S]*Count is 97/);
      assert.match(
        panels[2].text!,
        /^Saved · [A-Z][a-z]{2} [0-9]{1,2}, [0-9]{4} at [0-9]{1,2}:[0-9]{2}\s[AP]M\s.+$/m,
      );
      assert.doesNotMatch(
        JSON.stringify(reply),
        /Calendar|Move the dates|PM-|handoff:|receipt/,
      );
    } else closed(reply);
    closed(send());
    closed((await select())!());
    assert.equal(count(p, true), 0);
    assert.equal(grants(), initial);
    assert.deepEqual(p.snapshot(), before);
  }
});

test("loss of the request, project or exact reviewed version denies delivery", async (t) => {
  const p = setup(t);
  p.seed();
  for (const change of [
    "cancel",
    "disconnect",
    "competing",
    "timeout",
    "host",
    "replacement",
    "disabled",
    "commit",
  ]) {
    let now = 0,
      live = true;
    const { link, select } = await prepare(
      p,
      async () => 0,
      () => live,
      () => now,
    );
    const send = await select();
    assert.ok(send);
    assert.equal(count(p, true), 1);
    if (change === "cancel")
      await link.request({
        method: "notifications/cancelled",
        params: { requestId: 2 },
      });
    if (change === "disconnect") link.close();
    if (change === "competing")
      await link.request(frame(p, "resume_saved", 4, "chat-b"));
    if (change === "timeout") now = 120000;
    if (change === "host") live = false;
    if (change === "replacement") {
      const writer = p.open();
      writer.save(
        writer.choose(writer.list().choices[0].choice).receipt,
        "Newer change",
      );
    }
    if (change === "disabled") {
      p.store(disable);
      configure(p.home, p.repo);
    }
    if (change === "commit")
      p.git("-C", "demo", "commit", "--allow-empty", "-qm", "change");
    closed(send());
    assert.equal(count(p, true), 0, change);
  }
});

test("a checkout change during the final delivery host check closes the review", async (t) => {
  const p = setup(t);
  p.seed();
  let delivering = false,
    deliveryChecks = 0,
    advanced = false;
  const { select } = await prepare(
    p,
    async () => 0,
    () => {
      if (delivering && ++deliveryChecks === 2) {
        p.git("-C", "demo", "commit", "--allow-empty", "-qm", "change");
        advanced = true;
      }
      return true;
    },
  );
  const send = await select();
  assert.ok(send);
  assert.equal(count(p, true), 1);
  delivering = true;
  const reply = send();
  assert.equal(advanced, true);
  closed(reply);
  assert.equal(count(p, true), 0);
});

test("two independent saved reviews can finish in reverse order on identical request IDs", async (t) => {
  const p = setup(t);
  p.seed();
  p.seed("Calendar", "Move the dates");
  function chat(name: string, title: string) {
    const input = new PassThrough(),
      output = new PassThrough();
    const replies: string[] = [];
    let decide: ((choice: number) => void) | undefined;
    output.setEncoding("utf8").on("data", (line: string) => replies.push(line));
    serveResume(
      input,
      output,
      resumeSaved(
        p.home,
        p.repo,
        async (panel) => {
          if (panel.action === "Send once")
            return new Promise<number>((resolve) => {
              decide = resolve;
            });
          return panel.items?.indexOf(title) ?? 0;
        },
        () => true,
      ),
    );
    const send = (op: string, id: number) =>
      input.write(JSON.stringify(frame(p, op, id, name)) + "\n");
    send("prepare_resume", 1);
    return {
      replies,
      select: () => send("resume_saved", 2),
      approve: () => {
        assert.ok(decide);
        decide(0);
      },
      end: () => {
        input.end();
        output.end();
      },
    };
  }
  const a = chat("chat-a", "Daily totals"),
    b = chat("chat-b", "Calendar");
  await setImmediate();
  a.select();
  b.select();
  await setImmediate();
  b.approve();
  await setImmediate();
  assert.equal(a.replies.length, 1);
  assert.match(b.replies[1], /Move the dates/);
  a.approve();
  await setImmediate();
  assert.match(a.replies[1], /Count is 97/);
  assert.doesNotMatch(a.replies.join(""), /Move the dates|Calendar/);
  assert.doesNotMatch(b.replies.join(""), /Count is 97|Daily totals/);
  for (const c of [a, b]) {
    assert.deepEqual(
      c.replies.map((line) => JSON.parse(line).id),
      [1, 2],
    );
    c.end();
  }
  assert.equal(count(p, true), 0);
});

test("a later save while a reviewed handoff waits behind discovery cancels the write", async (t) => {
  const p = setup(t);
  p.seed();
  let release: (() => void) | undefined;
  const replies: string[] = [];
  const input = new PassThrough(),
    output = new Writable({
      write(data, _encoding, done) {
        replies.push(data.toString());
        if (JSON.parse(data.toString()).id === 3) release = done;
        else done();
      },
    });
  serveResume(
    input,
    output,
    resumeSaved(
      p.home,
      p.repo,
      async () => 0,
      () => true,
    ),
  );
  const send = (data: unknown) => input.write(JSON.stringify(data) + "\n");
  send(frame(p, "prepare_resume", 1));
  await setImmediate();
  send({ id: 3, method: "tools/list" });
  await setImmediate();
  send(frame(p, "resume_saved", 2));
  await setImmediate();
  assert.ok(release);
  assert.equal(count(p, true), 1);
  const writer = p.open();
  writer.save(
    writer.choose(writer.list().choices[0].choice).receipt,
    "Updated",
  );
  release();
  await setImmediate();
  input.end();
  output.end();
  closed(JSON.parse(replies[2]));
  assert.doesNotMatch(replies.join(""), /Daily totals|Count is|Updated/);
  assert.equal(count(p, true), 0);
});

test("expiry during local consent and an ambiguous catalog cannot open a preview", async (t) => {
  const p = setup(t);
  p.seed();
  let now = 0;
  const shown: string[] = [];
  const first = await prepare(
    p,
    async (panel) => {
      shown.push(panel.action);
      now = 120000;
      return 0;
    },
    () => true,
    () => now,
  );
  closed((await first.select())!());
  assert.equal(count(p), 0);
  p.seed("Daily totals");
  const next = await prepare(p, async (panel) => {
    shown.push(panel.action);
    return 0;
  });
  closed((await next.select())!());
  assert.deepEqual(shown, ["Show tasks", "Show tasks"]);
  assert.equal(count(p, true), 0);
});
