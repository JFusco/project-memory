import assert from "node:assert/strict";
import { test } from "node:test";
import { approveShare } from "../../../../server/lessons/sharing/review.ts";
import { readShare } from "../../../../server/lessons/sharing/read.ts";
import { setLearning } from "../../../../server/projects/learning.ts";
import { correct } from "../../../../server/decisions/correct.ts";
import { proofFixture, signal, rule } from "../proof.ts";
import { sharing, layout, grants, empty, project } from "./fixture.ts";

test("confirm the precise general hint and recipient with the local operator", (t) => {
  const { a, b, p, expected, read, revoke } = sharing(t);
  assert.equal(a.verifyAnother(rule, "Review another import"), "verified");
  const another = a.store(
    (s) =>
      s.db
        .prepare("SELECT source FROM lesson_proofs WHERE source<>?")
        .get(p.source)?.source,
  );
  assert.ok(typeof another === "string");
  const before = b.snapshot();
  assert.deepEqual(read(), empty);
  const reviewed: string[] = [];
  for (const source of [p.source, another])
    assert.equal(
      approveShare({ ...p, source }, (card) => {
        assert.ok(Object.isFrozen(card));
        assert.deepEqual(card, {
          from: a.repo.root,
          to: b.repo.root,
          source,
          version: 1,
          text: p.text,
          operation: rule.operation,
          symptom: rule.symptom,
        });
        reviewed.push(card.source);
        assert.equal(a.store(layout), 6);
        assert.equal(b.store(layout), 5);
        return false;
      }),
      false,
    );
  assert.deepEqual(reviewed, [p.source, another]);
  assert.equal(a.store(layout), 6);
  assert.deepEqual(read(), empty);
  assert.ok(approveShare(p, () => true));
  assert.equal(a.store(layout), 7);
  assert.equal(a.store(grants), 1);
  assert.deepEqual(read(), expected);
  assert.deepEqual(read(), expected);
  for (const changed of [
    { version: 2 },
    { text: "A different lesson" },
    { rule: { ...rule, revision: 2 } },
    { from: p.to },
    { source: another },
    { source: b.source },
  ])
    assert.deepEqual(read(changed), empty);
  const other = proofFixture(t);
  assert.deepEqual(
    readShare({ ...p, to: project(other) }, other.bound, signal),
    empty,
  );
  assert.deepEqual(readShare(p, other.bound, signal), empty);
  assert.deepEqual(
    readShare(p, b.bound, { ...signal, symptom: "timeout" }),
    empty,
  );
  assert.deepEqual(
    readShare(p, b.bound, { ...signal, source: p.source }),
    empty,
  );
  assert.equal(b.store(layout), 5);
  assert.deepEqual(b.snapshot(), before);
  assert.equal(b.store(b.count), 0);
  assert.equal(
    b.store(
      (s) =>
        s.db
          .prepare(
            "SELECT count(*) AS n FROM records WHERE instr(content,?) OR instr(content,?)",
          )
          .get(p.text, p.source)?.n,
    ),
    0,
  );
  assert.equal(revoke(), true);
  assert.equal(a.store(grants), 0);
  assert.deepEqual(read(), empty);
});

test("reject unfiltered, invalid and private proposals before showing the review", (t) => {
  const { a, p } = sharing(t);
  const never = () => {
    throw Error("unexpected approval prompt");
  };
  for (const text of [
    "",
    "email@example.org",
    "a/b",
    "Resetting a password failed",
    "API token expired",
    "test\ncase",
    "x".repeat(161),
    rule.hint,
    rule.resolution,
    rule.reportedCheck,
    rule.failed,
  ])
    assert.equal(approveShare({ ...p, text }, never), false);
  for (const patch of [
    { to: p.from },
    { source: "foreign" },
    { version: 0 },
    { version: NaN },
    { rule: { ...rule, hint: "other" } },
  ])
    assert.equal(approveShare({ ...p, ...patch }, never), false);
  assert.equal(a.store(layout), 6);
});

test("a stale approval cannot override a newer decision or consent change", (t) => {
  for (const action of [
    "recipient",
    "origin",
    "correct",
    "revoke",
    "approve",
    "proposal",
  ]) {
    const { a, b, p, read, revoke } = sharing(t);
    const changed = {
      ...p,
      text: "Check all pages of a paginated result.",
      version: 2,
    };
    const draft = { ...p };
    assert.equal(
      approveShare(draft, () => {
        if (action === "correct")
          a.store((s) =>
            correct(s, a.scope, a.repo.revision, p.source, {
              next: "New information",
            }),
          );
        if (action === "revoke") revoke();
        if (action === "approve") assert.ok(approveShare(changed, () => true));
        if (action === "proposal") draft.text = changed.text;
        if (action === "origin" || action === "recipient") {
          const side = action === "origin" ? a : b;
          side.store((s) => {
            setLearning(s, side.repo.project, false);
            setLearning(s, side.repo.project, true);
          });
        }
        return true;
      }),
      false,
    );
    assert.deepEqual(read(), empty);
    if (action === "approve")
      assert.deepEqual(read(changed).hints, [changed.text]);
  }
});

test("replacement removes the old version and revocation needs no recipient", (t) => {
  const { b, p, read, approve, revoke } = sharing(t);
  assert.ok(approve());
  const next = {
    text: "Compare the assembled result with the known source count.",
    version: 2,
  };
  assert.ok(approveShare({ ...p, ...next }, () => true));
  assert.deepEqual(read(), empty);
  assert.deepEqual(read(next).hints, [next.text]);
  b.store((s) => setLearning(s, b.repo.project, false));
  assert.ok(revoke());
  assert.deepEqual(read(next), empty);
});

test("a full source refuses new destinations without changing the decision", (t) => {
  const { a, p, approve, read } = sharing(t);
  assert.ok(approve());
  for (let i = 1; i < 20; i++) {
    const recipient = proofFixture(t);
    assert.ok(approveShare({ ...p, to: project(recipient) }, () => true));
  }
  assert.equal(a.store(grants), 20);
  const stamp = () =>
    a.store(
      (s) => s.db.prepare("SELECT stamp FROM lesson_decision").get()?.stamp,
    );
  const before = stamp();
  assert.ok(before);
  const extra = proofFixture(t);
  assert.equal(
    approveShare({ ...p, to: project(extra) }, () => true),
    false,
  );
  assert.equal(a.store(grants), 20);
  assert.equal(stamp(), before);
  const replacement = { version: 2 };
  assert.ok(approveShare({ ...p, ...replacement }, () => true));
  assert.equal(a.store(grants), 20);
  assert.deepEqual(read(), empty);
  assert.deepEqual(read(replacement), { ...empty, hints: [p.text] });
});
