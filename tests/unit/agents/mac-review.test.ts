import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import { copyFileSync, renameSync, chmodSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { inboxFixture } from "../lessons/inbox/fixture.ts";
import { submitProposal } from "../../../server/lessons/inbox/submit.ts";
import { access } from "../../../server/store/access.ts";
import { storeFile } from "../../../server/store/file.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { setProposalWriter } from "../../../server/projects/proposal-writers.ts";
import { dashboard } from "../../../server/viewer/dashboard.ts";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";

function inbox(t: TestContext) {
  const f = inboxFixture(t);
  const { home, repo, host, origin, raw } = f;
  const request = {
    action: "list",
    kind: "pending",
    checkout: repo.root,
    source: home,
    page: 0,
  };
  const submit = () => submitProposal(origin, raw, host);
  const page = async (kind = "pending") => {
    const { data } = await reviewOnMac({ ...request, kind });
    assert.ok(data);
    return data;
  };
  async function open(kind = "pending") {
    const { value, binding, checkoutId, revisionId } = await page(kind);
    assert.equal(value.items.length, 1);
    return {
      ...request,
      action: "open",
      kind,
      ref: value.items[0].ref,
      binding,
      checkoutId,
      revisionId,
    };
  }
  return { ...f, request, submit, page, open };
}

test("only a local panel can edit and decide, even when a script holds a valid offer", async (t) => {
  const { request, page, submit, open, raw } = inbox(t);
  assert.deepEqual(await reviewOnMac(request), { state: "no-inbox" });
  assert.equal(submit(), "accepted");
  assert.deepEqual((await page("saved")).value.totals, {
    pending: 1,
    saved: 0,
  });
  const card = await open();
  let calls = 0;
  const refuse = () => {
    calls++;
    return { action: "dismiss" };
  };
  for (const input of [
    { ...card, approved: true },
    { ...card, choice: "dismiss" },
    { ...card, fix: raw.fix },
    { ...card, action: "save" },
    { ...card, action: "forget" },
    { ...card, action: "dismiss" },
    { ...card, checkout: "." },
    { ...card, source: "default" },
    { ...card, binding: "a".repeat(64) },
    { ...card, ref: "b".repeat(64) },
    { ...card, revisionId: "c".repeat(64) },
  ]) {
    const reply = await reviewOnMac(input, refuse);
    assert.ok(
      reply.state &&
        ["unavailable", "stale", "checkout-changed"].includes(reply.state),
    );
    assert.equal(dashboard(input).ok, false);
  }
  assert.equal(calls, 0);
  for (const frame of [
    request,
    card,
    { ...card, approved: true, action: "save" },
  ]) {
    const scripted = spawnSync(
      process.execPath,
      ["server/cli.ts", "lesson-review"],
      { input: JSON.stringify(frame) + "\n", encoding: "utf8", timeout: 15000 },
    );
    assert.equal(scripted.status, 1);
    assert.equal(scripted.stdout, "");
    assert.doesNotMatch(scripted.stderr, /Follow every continuation marker/);
  }
  assert.deepEqual(await open(), card);
  assert.deepEqual(await reviewOnMac(card, () => ({ action: "cancel" })), {
    state: "cancelled",
  });
  for (const value of [
    { action: "forget" },
    { action: "dismiss", confirm: true },
    null,
  ]) {
    assert.deepEqual(await reviewOnMac(card, () => value), {
      state: "unavailable",
    });
  }
  const edit = {
    action: "save",
    operation: raw.operation,
    symptom: raw.symptom,
    problem: raw.problem,
    fix: "Keep reading until the final page",
    check: raw.check,
  };
  assert.deepEqual(await reviewOnMac(card, () => ({ ...edit, fix: "" })), {
    state: "invalid-edit",
  });
  assert.equal((await page()).value.items[0].fix, raw.fix);
  let shown: unknown;
  // Discard the acknowledgement and reload from the store before considering any retry.
  await reviewOnMac(card, (item) => {
    shown = item;
    return edit;
  });
  assert.deepEqual(shown, {
    project: "demo",
    checkout: card.checkout,
    folder: card.source,
    kind: "pending",
    operation: raw.operation,
    symptom: raw.symptom,
    problem: raw.problem,
    fix: raw.fix,
    check: raw.check,
    agents: ["claude"],
    sameRevision: true,
  });
  assert.equal((await page("saved")).value.items[0].fix, edit.fix);
  const emptied = (await page()).value;
  assert.deepEqual(emptied.totals, { pending: 0, saved: 1 });
  assert.ok(!JSON.stringify(emptied).includes(edit.fix));
  assert.deepEqual(await reviewOnMac(card, refuse), { state: "stale" });
  assert.equal(calls, 0);
  assert.equal(submit(), "accepted");
  assert.equal((await page()).value.items.length, 0);
  const saved = await open("saved");
  assert.deepEqual(await reviewOnMac(saved, () => edit), {
    state: "unavailable",
  });
  assert.deepEqual(await reviewOnMac(saved, () => ({ action: "forget" })), {
    state: "forgotten",
  });
  assert.equal(submit(), "accepted");
  assert.deepEqual(
    await reviewOnMac(await open(), () => ({ action: "dismiss" })),
    { state: "dismissed" },
  );
  assert.equal((await page()).value.items.length, 0);
  assert.deepEqual((await page()).value.totals, { pending: 0, saved: 0 });
});

test("policy changes while reading a card cannot be overwritten by a delayed click", async (t) => {
  const { home, repo, submit, open, request } = inbox(t);
  assert.equal(submit(), "accepted");
  const card = await open();
  const result = await reviewOnMac(card, () => {
    access(home, repo.project, (s) => setLearning(s, repo.project, false));
    return { action: "dismiss" };
  });
  assert.deepEqual(result, { state: "learning-off" });
  assert.deepEqual(await reviewOnMac(request), { state: "learning-off" });
  access(home, repo.project, (s) => setLearning(s, repo.project, true));
  assert.deepEqual(await reviewOnMac(card, () => ({ action: "dismiss" })), {
    state: "stale",
  });
});

test("an identical replacement file cannot receive a decision from the earlier copy", async (t) => {
  const { home, repo, submit, open, page } = inbox(t);
  assert.equal(submit(), "accepted");
  const card = await open();
  const { file } = storeFile(home, repo.project, false);
  const result = await reviewOnMac(card, () => {
    copyFileSync(file, file + ".replacement");
    chmodSync(file + ".replacement", 0o600);
    renameSync(file + ".replacement", file);
    return { action: "dismiss" };
  });
  assert.equal(result.state, "checkout-changed");
  assert.equal((await page()).value.items.length, 1);
});

test("a commit while the panel is open leaves the old draft available for a fresh review", async (t) => {
  const { repo, submit, open, page, git } = inbox(t);
  assert.equal(submit(), "accepted");
  const result = await reviewOnMac(await open(), () => {
    git("-C", repo.root, "commit", "--allow-empty", "-qm", "Another revision");
    return { action: "dismiss" };
  });
  assert.deepEqual(result, { state: "checkout-changed" });
  assert.equal((await page()).value.items[0].sameRevision, false);
});

test("correctable edits stay in the panel until another explicit decision", async (t) => {
  const { page, submit, open, raw } = inbox(t);
  assert.equal(submit(), "accepted");
  const request = await open();
  const changes = {
    action: "save",
    operation: raw.operation,
    symptom: raw.symptom,
    problem: raw.problem,
    fix: raw.fix,
    check: raw.fix,
  };
  const decisions: string[] = [];
  const result = await reviewOnMac(request, (item) => {
    decisions.push(item.correction ?? "initial");
    if (decisions.length > 2) throw Error();
    if (!item.correction) return changes;
    assert.equal(item.check, changes.check);
    return { action: "cancel" };
  });
  assert.deepEqual(result, { state: "cancelled" });
  assert.deepEqual(decisions, ["initial", "distinct"]);
  assert.equal((await page()).value.items[0].check, raw.check);
  const second = await reviewOnMac(request, (item) =>
    item.correction ? { ...changes, check: raw.check } : changes,
  );
  assert.deepEqual(second, { state: "saved" });
  assert.equal((await page("saved")).value.items.length, 1);
});

test("a cancelled generation cannot write even with a valid reply", async (t) => {
  const { page, submit, open } = inbox(t);
  assert.equal(submit(), "accepted");
  let active = true;
  const result = await reviewOnMac(
    await open(),
    () => {
      active = false;
      return { action: "dismiss" };
    },
    Date.now,
    () => active,
  );
  assert.deepEqual(result, { state: "cancelled" });
  assert.equal((await page()).value.items.length, 1);
});

test("a lost acknowledgment after the store commits does not invite an automatic retry", async (t) => {
  const { page, submit, open, raw } = inbox(t);
  assert.equal(submit(), "accepted");
  const req = await open();
  const original = DatabaseSync.prototype.exec;
  let commits = 0;
  const lost = t.mock.method(
    DatabaseSync.prototype,
    "exec",
    function (this: DatabaseSync, query: string) {
      original.call(this, query);
      if (query === "RELEASE operation; COMMIT") {
        commits++;
        throw Error("No receipt");
      }
    },
  );
  const result = await reviewOnMac(req, () => ({
    action: "save",
    operation: raw.operation,
    symptom: raw.symptom,
    problem: raw.problem,
    fix: raw.fix,
    check: raw.check,
  }));
  lost.mock.restore();
  assert.deepEqual(result, { state: "uncertain" });
  assert.equal(commits, 1);
  assert.equal((await page()).value.items.length, 0);
  assert.equal((await page("saved")).value.items.length, 1);
});

test("a privacy filter rejection stays in the native form, with no writes", async (t) => {
  const { open, submit, raw } = inbox(t);
  assert.equal(submit(), "accepted");
  const req = await open();
  const edit = {
    action: "save",
    operation: raw.operation,
    symptom: raw.symptom,
    problem: raw.problem,
    fix: "password=synthetic",
    check: raw.check,
  };
  let attempts = 0;
  const reply = await reviewOnMac(req, (item) => {
    if (++attempts === 1) return edit;
    assert.equal(item.correction, "fix");
    assert.equal(item.fix, edit.fix);
    return { action: "cancel" };
  });
  assert.deepEqual(reply, { state: "cancelled" });
  assert.equal(attempts, 2);
  assert.deepEqual(await open(), req);
});

for (const phase of ["before opening", "during correction"]) {
  test(
    "a withheld matching copy " +
      phase +
      " blocks presentation and keeps the offer private",
    async (t) => {
      const { origin, host, raw, page, open } = inbox(t);
      const peer = { ...origin, agent: "codex", stamp: randomUUID() };
      const initial = () => ({ ...host.initial()!, writers: [origin, peer] });
      assert.equal(
        submitProposal(origin, raw, { ...host, initial }),
        "accepted",
      );
      const offer = await open();
      const visible = (await page()).value;
      assert.equal(visible.items[0].blocked, false);
      const withhold = () =>
        submitProposal(
          peer,
          raw,
          { current: () => peer, initial },
          () => Date.now() + 86400000,
        );
      if (phase === "before opening") assert.equal(withhold(), "accepted");
      let presented = 0;
      const outcome = await reviewOnMac(offer, (item) => {
        if (++presented > 1) return { action: "cancel" };
        assert.ok(!Object.hasOwn(item, "blocked"));
        assert.equal(withhold(), "accepted");
        return {
          action: "save",
          operation: raw.operation,
          symptom: raw.symptom,
          problem: raw.problem,
          fix: raw.fix,
          check: raw.fix,
        };
      });
      assert.deepEqual(outcome, { state: "blocked" });
      assert.equal(presented, phase === "before opening" ? 0 : 1);
      assert.deepEqual((await page()).value, {
        ...visible,
        items: [{ ...visible.items[0], blocked: true }],
      });
      assert.deepEqual((await page("saved")).value.items, []);
    },
  );
}

for (const [change, state] of [
  ["roster", "stale"],
  ["withheld", "blocked"],
  ["expired", "stale"],
  ["backward clock", "unavailable"],
] as const) {
  test(`a ${change} change before acceptance refuses the reservation without maintenance`, async (t) => {
    const { home, repo, origin, host, raw, open } = inbox(t);
    const peer = { ...origin, agent: "codex", stamp: randomUUID() };
    const initial = () => ({ ...host.initial()!, writers: [origin, peer] });
    assert.equal(submitProposal(origin, raw, { ...host, initial }), "accepted");
    const request = await open();
    const file = storeFile(home, repo.project, false).file;
    let now = Date.now();
    let accepted = 0;
    let maintenance = 0;
    let commits = 0;
    let reserved = false;
    const original = DatabaseSync.prototype.exec;
    // Mutate during presentation, before the decision reservation. Keep the
    // unrelated expiry sentinel out of the mutation’s ordinary maintenance.
    const result = await reviewOnMac(
      request,
      () => {
        if (change === "roster")
          access(home, repo.project, (s) => setProposalWriter(s, peer, true));
        if (change === "withheld")
          assert.equal(
            submitProposal(
              peer,
              raw,
              { current: () => peer, initial },
              () => now + 86400000,
            ),
            "accepted",
          );
        const db = new DatabaseSync(file);
        try {
          db.exec("INSERT INTO deliveries VALUES('expired',1)");
        } finally {
          db.close();
        }
        t.mock.method(
          DatabaseSync.prototype,
          "exec",
          function (this: DatabaseSync, sql: string) {
            if (sql.endsWith("BEGIN IMMEDIATE")) {
              reserved = true;
              if (change === "expired") now += 31 * 86400000;
              if (change === "backward clock") now--;
            }
            if (
              reserved &&
              sql.startsWith("CREATE TABLE IF NOT EXISTS baseline")
            )
              maintenance++;
            if (reserved && sql.endsWith("COMMIT")) commits++;
            original.call(this, sql);
          },
        );
        return { action: "dismiss" };
      },
      () => now,
      () => true,
      () => {
        accepted++;
        return true;
      },
    );
    assert.deepEqual(result, { state });
    assert.equal(reserved, true);
    assert.deepEqual(
      { accepted, maintenance, commits },
      { accepted: 0, maintenance: 0, commits: 0 },
    );
    const db = new DatabaseSync(file, { readOnly: true });
    try {
      assert.equal(
        db
          .prepare("SELECT count(*) n FROM deliveries WHERE key='expired'")
          .get()?.n,
        1,
      );
      assert.equal(
        db.prepare("SELECT count(*) n FROM lesson_pending").get()?.n,
        change === "withheld" ? 2 : 1,
      );
      assert.equal(
        db.prepare("SELECT count(*) n FROM lesson_dismissals").get()?.n,
        0,
      );
    } finally {
      db.close();
    }
  });
}
