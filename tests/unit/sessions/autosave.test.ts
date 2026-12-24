import { test } from "node:test";
import assert from "node:assert/strict";
import { claim } from "../../../server/handoffs/claim.ts";
import { forget } from "../../../server/retention/forget.ts";
import { correct } from "../../../server/decisions/correct.ts";
import { setup } from "./chat.ts";

test("two independent chats compete for one version and cannot replay a lost reply", (t) => {
  const { open, seed, snapshot, approve } = setup(t);
  seed();
  const a = open(),
    b = open("claude");
  const one = a.choose(a.list().choices[0].choice),
    two = b.choose(b.list().choices[0].choice);
  assert.throws(() => b.save(one.receipt, "Foreign receipt"));
  const updated = a.save(one.receipt, "Updated");
  assert.equal(updated.reviewRequired, true);
  assert.equal(updated.version, 1);
  assert.throws(() => a.save(one.receipt, "Lost reply"));
  const same = a.save(updated.receipt, "Count is 97");
  assert.equal(same.saved, false);
  assert.equal(same.reviewRequired, undefined);
  approve("Updated");
  assert.throws(() => a.save(same.receipt, "Late"));
  assert.throws(() => b.save(two.receipt, "Stale"));
  assert.throws(() => b.save(two.receipt, "Retry"));
  assert.equal(snapshot()[0].version, 2);
});

test("stale choices, foreign choices, failed first saves and changed grants leave no new task", (t) => {
  const { open, seed, snapshot, allow, store } = setup(t);
  const a = open(),
    b = open();
  const stale = a.list(),
    foreign = b.list();
  assert.throws(() => b.choose(stale.start));
  assert.throws(() => b.choose(foreign.start));
  seed();
  assert.throws(() => a.choose(stale.start));
  const c = open(),
    newWork = c.choose(c.list().start);
  assert.throws(() => c.save(newWork.receipt, "Text", "bad/path"));
  assert.throws(() => c.save(newWork.receipt, "password", "A title"));
  assert.equal(c.session.task, null);
  assert.equal(
    store(
      (s) =>
        s.db.prepare("SELECT task FROM sessions WHERE id=?").get(c.c.id)?.task,
    ),
    null,
  );
  assert.equal(
    store(
      (s) => s.db.prepare("SELECT count(*) n FROM handoff_titles").get()?.n,
    ),
    1,
  );
  allow("codex", false);
  allow("codex");
  assert.throws(() => c.save(newWork.receipt, "Revoked", "Other task"));
  assert.equal(snapshot().length, 1);
});

test("current corrections, claims and deletion stop stale autosaves across opens", (t) => {
  const { open, seed, snapshot, repo, store } = setup(t);
  for (const action of ["correct", "claim", "forget"]) {
    const task = seed("Task " + action);
    const selected = open();
    const result = selected.choose(
      selected.list().choices.find((item) => item.title === "Task " + action)!
        .choice,
    );
    const scope = { tree: repo.tree, task };
    const id = snapshot().find((item) => item.task === task)!.checkpoint;
    store((s) => {
      if (action === "claim") claim(s, scope, repo.revision, id, "viewer");
      if (action === "correct")
        correct(s, scope, repo.revision, id, { next: "Revised" });
      if (action === "forget") forget(s, scope, id);
    });
    const before = snapshot();
    assert.throws(() => selected.save(result.receipt, "Stale"));
    assert.deepEqual(snapshot(), before);
  }
});

test("loss of live approval during a write rolls the complete operation back", (t) => {
  const { open, snapshot, store } = setup(t);
  let checks = 0;
  const a = open("codex", () => {
    if (++checks === 6) throw Error("Closed");
  });
  const selected = a.choose(a.list().start);
  assert.throws(() => a.save(selected.receipt, "Attempt", "Layout"), /Closed/);
  assert.deepEqual(snapshot(), []);
  assert.equal(
    store((s) => s.db.prepare("SELECT count(*) n FROM records").get()?.n),
    0,
  );
  assert.equal(a.session.task, null);
});
