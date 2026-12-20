import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { candidateFixture, example } from "./fixture.ts";
import { recordCandidate } from "../../../server/lessons/candidate.ts";
import { correct } from "../../../server/decisions/correct.ts";
import { forget } from "../../../server/retention/forget.ts";
import {
  setLearning,
  learningEpoch,
} from "../../../server/projects/learning.ts";
import { disable } from "../../../server/projects/configure.ts";

test("one recent checkpoint, no extra prose or retry votes", (t) => {
  const p = candidateFixture(t);
  const before = p.snapshot();
  assert.equal(p.submit(), "candidate");
  assert.equal(p.submit(), "duplicate");
  for (const extra of [
    { operation: "export" },
    { attemptId: randomUUID() },
    { failed: "Changed" },
    { resolution: "Different" },
    { reportedCheck: "Unrelated" },
    { verified: true },
  ])
    assert.equal(p.submit({ ...example, ...extra }), "skipped");
  assert.equal(p.store(p.count), 1);
  const row = p.store((s) =>
    s.db.prepare("SELECT * FROM lesson_candidates").get()!,
  );
  assert.deepEqual(Object.keys(row).sort(), [
    "attempt",
    "created",
    "operation",
    "source",
    "symptom",
  ]);
  assert.equal(row.source, p.source);
  assert.notEqual(row.attempt, example.attemptId);
  assert.deepEqual(p.snapshot(), before);
});

test("scope and authorization come from a live, current writer", (t) => {
  const p = candidateFixture(t),
    other = candidateFixture(t);
  assert.equal(p.submit(example, other.context), "skipped");
  assert.equal(p.submit(example, { epoch: "expired" }), "skipped");
  assert.equal(p.submit(example, { version: 0 }), "skipped");
  assert.throws(() => p.submit(example, { task: "foreign" }));
  const reader = p.open();
  reader.choose(reader.list().choices[0].choice);
  assert.equal(p.submit(example, { owner: reader.c }), "skipped");
  p.allow("codex", false);
  assert.throws(() => p.submit());
  p.allow("codex", true);
  assert.throws(() => p.submit());
  assert.equal(p.store(p.count), 0);
});

test("stale checkpoints, stale revisions and closed connections cannot contribute", (t) => {
  const p = candidateFixture(t);
  assert.equal(
    p.at(Date.now() + 3601000, (s) => recordCandidate(s, p.context, example))
      .status,
    "skipped",
  );
  p.agent.session.call("autosave", {
    ...p.note,
    next: "Run another check",
    receipt: p.saved.receipt,
  });
  assert.equal(p.submit(), "skipped");
  p.git("-C", "demo", "commit", "--allow-empty", "-qm", "Advance");
  assert.equal(p.submit(example, { version: 2 }), "skipped");
  p.agent.close();
  assert.throws(() => p.submit());
  assert.equal(p.store(p.count), 0);
});

test("source changes and withdrawal remove the candidate atomically", (t) => {
  for (const action of ["correct", "forget", "disable", "withdraw"]) {
    const p = candidateFixture(t);
    assert.equal(p.submit(), "candidate");
    p.store((s) => {
      if (action === "correct")
        correct(s, p.scope, p.repo.revision, p.source, { next: "New check" });
      if (action === "forget") forget(s, p.scope, p.source);
      if (action === "disable") disable(s);
      if (action === "withdraw") setLearning(s, p.repo.project, false);
      assert.equal(p.count(s), 0);
    });
    assert.equal(p.store(p.count), 0);
    assert.equal(p.submit(), "skipped");
  }
});

test("expiry clears the candidate without deleting a saved task", (t) => {
  const p = candidateFixture(t);
  assert.equal(p.submit(), "candidate");
  const before = p.snapshot();
  assert.equal(p.at(Date.now() + 30 * 86400000, p.count), 0);
  assert.deepEqual(p.snapshot(), before);
});

test("failed transactions leave no candidate or spent allowance", (t) => {
  const p = candidateFixture(t);
  assert.throws(
    () =>
      p.store((s) => {
        assert.equal(
          recordCandidate(s, p.context, example).status,
          "candidate",
        );
        throw Error("cancel late");
      }),
    /cancel late/,
  );
  assert.equal(p.store(p.count), 0);
  p.store((s) => {
    assert.equal(s.db.prepare("SELECT used FROM lesson_policy").get()?.used, 0);
    s.db.exec("UPDATE lesson_policy SET used=20");
  });
  assert.equal(p.submit(), "skipped");
  p.store((s) => s.db.exec("UPDATE lesson_policy SET window=window-3600000"));
  assert.equal(p.submit(), "candidate");
});
test("a new opt-in cannot reclaim a previous checkpoint", (t) => {
  const p = candidateFixture(t);
  p.at(Date.now() + 1, (s) => {
    setLearning(s, p.repo.project, false);
    setLearning(s, p.repo.project, true);
    const epoch = learningEpoch(s, p.repo.project);
    for (const context of [p.context, { ...p.context, epoch }])
      assert.equal(recordCandidate(s, context, example).status, "skipped");
  });
  assert.equal(p.store(p.count), 0);
});

test("a full project declines new candidates without displacing older ones", (t) => {
  const p = candidateFixture(t);
  p.store((s) => {
    const add = s.db.prepare(
      "INSERT INTO records(id,kind,content,created) VALUES(?, 'checkpoint', 'synthetic', ?)",
    );
    const keep = s.db.prepare(
      "INSERT INTO lesson_candidates VALUES(?,?,'import','incomplete-result',?)",
    );
    for (let n = 0; n < 200; n++) {
      add.run(String(n), s.now);
      keep.run(String(n), randomUUID(), s.now);
    }
  });
  assert.equal(p.submit(), "skipped");
  assert.equal(p.store(p.count), 200);
});
