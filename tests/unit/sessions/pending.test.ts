import { test } from "node:test";
import assert from "node:assert/strict";
import { setup } from "./chat.ts";
import { hasDrafts } from "../../../server/store/drafts.ts";
import { access } from "../../../server/store/access.ts";
import { forget } from "../../../server/retention/forget.ts";
import { disable } from "../../../server/projects/configure.ts";
import { setLearning } from "../../../server/projects/learning.ts";

test("no drafts on invalid, replayed or unchanged input and no search or checkpoint leakage", (t) => {
  const p = setup(t);
  p.seed();
  const c = p.open();
  const first = c.choose(c.list().choices[0].choice);
  assert.throws(() => c.save(first.receipt, "password"));
  const noop = c.save(first.receipt, "Count is 97");
  assert.throws(() => c.save(first.receipt, "Stale"));
  assert.equal(
    p.store((s) => hasDrafts(s.db)),
    false,
  );
  const note = {
    next: "Run the synthetic probe",
    decision: "Protect Moonflower",
    evidence: "Observed overlap",
    verification: "Proved fixture",
    failed: "First probe",
    question: "Which day?",
  };
  const result = c.session.call("autosave", { receipt: noop.receipt, ...note });
  assert.doesNotMatch(JSON.stringify(result), /Moonflower/);
  assert.deepEqual(result, {
    saved: false,
    drafted: true,
    reviewRequired: true,
    version: 1,
    receipt: (result as { receipt: string }).receipt,
  });
  p.store((s) => {
    assert.deepEqual(
      JSON.parse(
        String(s.db.prepare("SELECT note FROM handoff_drafts").get()?.note),
      ),
      note,
    );
    assert.equal(
      s.db
        .prepare("SELECT 1 FROM lookup WHERE lookup MATCH 'Moonflower'")
        .get(),
      undefined,
    );
    assert.equal(
      s.db
        .prepare("SELECT 1 FROM records WHERE content LIKE '%Moonflower%'")
        .get(),
      undefined,
    );
    setLearning(s, p.repo.project, true);
  });
  assert.ok(p.store((s) => hasDrafts(s.db)));
});

test("withdrawal, disabling, forgetting and expiry remove even disconnected drafts", (t) => {
  for (const change of ["withdraw", "disable", "forget", "expire"]) {
    const p = setup(t);
    const task = p.seed();
    const c = p.open();
    c.save(c.choose(c.list().choices[0].choice).receipt, "Pending");
    c.close();
    const created = Number(
      p.store(
        (s) =>
          s.db.prepare("SELECT created FROM handoff_drafts").get()?.created,
      ),
    );
    const id = p.snapshot()[0].checkpoint;
    if (change === "withdraw") {
      p.allow("codex", false);
      p.allow("codex");
    }
    if (change === "disable") p.store(disable);
    if (change === "forget")
      p.store((s) => forget(s, { tree: p.repo.tree, task }, id));
    if (change === "expire")
      access(p.home, p.repo.project, () => {}, false, created + 30 * 86400000);
    assert.equal(
      p.store((s) => hasDrafts(s.db)),
      false,
      change,
    );
  }
});

test("a full list keeps every earlier draft and reports capacity without displacing one", (t) => {
  const p = setup(t);
  p.seed();
  const c = p.open();
  let { receipt } = c.choose(c.list().choices[0].choice);
  for (let i = 0; i <= 40; i++) {
    const reply = c.session.call("autosave", {
      receipt,
      next: "Check batch " + i,
    }) as { drafted: boolean; receipt: string };
    assert.equal(reply.drafted, i < 40);
    receipt = reply.receipt;
  }
  const retained = p.store(({ db }) =>
    db
      .prepare(
        "SELECT json_extract(note, '$.next') AS next FROM handoff_drafts",
      )
      .all()
      .map((row) => row.next)
      .sort(),
  );
  assert.deepEqual(
    retained,
    Array.from({ length: 40 }, (_, i) => "Check batch " + i).sort(),
  );
  assert.equal(p.snapshot()[0].version, 1);
});
