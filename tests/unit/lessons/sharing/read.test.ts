import assert from "node:assert/strict";
import { test } from "node:test";
import { renameSync } from "node:fs";
import { correct } from "../../../../server/decisions/correct.ts";
import { claim } from "../../../../server/handoffs/claim.ts";
import { forget } from "../../../../server/retention/forget.ts";
import {
  setLearning,
  learningEpoch,
} from "../../../../server/projects/learning.ts";
import { disable } from "../../../../server/projects/configure.ts";
import { lessonCall } from "../../../../server/lessons/call.ts";
import { recall } from "../../../../server/lessons/recall.ts";
import { readShare } from "../../../../server/lessons/sharing/read.ts";
import { signal, rule } from "../proof.ts";
import { sharing, empty, grants } from "./fixture.ts";

test("a connection closed during share selection never reads the source", (t) => {
  const { b, p, approve } = sharing(t);
  assert.ok(approve());
  let closed = false;
  let reads = 0;
  assert.throws(
    () =>
      lessonCall(
        b.home,
        b.bound,
        {
          version: 1,
          rules: () => [rule],
          share() {
            closed = true;
            return {
              ...p,
              get rule() {
                reads++;
                return rule;
              },
            };
          },
        },
        "recall_lessons",
        signal,
        () => {
          if (closed) throw Error("Closed connection");
        },
      ),
    /Closed connection/,
  );
  assert.equal(reads, 0);
});

test("revocation during catalog refresh withholds the shared hint", (t) => {
  const { b, p, approve, revoke, expected } = sharing(t);
  assert.ok(approve());
  const lookup = (revokeOnRefresh: boolean) => {
    let reads = 0;
    const result = recall(
      b.store,
      b.bound,
      signal,
      {
        version: 1,
        rules() {
          if (++reads === 2 && revokeOnRefresh) assert.ok(revoke());
          return [rule];
        },
        share: () => p,
      },
      b.home,
      () => {},
    );
    assert.equal(reads, 2);
    return result;
  };
  assert.deepEqual(lookup(false), expected);
  assert.deepEqual(lookup(true), empty);
});

test("successful local replay never extends a cross-project approval", (t) => {
  const { a, approve, read, expected } = sharing(t);
  const safe = { ...rule, recheckOnRecall: true } as const;
  assert.ok(approve());
  assert.deepEqual(read({ rule: safe }), expected);
  a.git("-C", "demo", "commit", "--allow-empty", "-qm", "Next revision");
  const reader = a.open("claude");
  const choice = reader.choose(reader.list().start);
  const saved = reader.save(choice.receipt, "Check again", "Next delivery");
  const bound = {
    ...a.bound,
    owner: reader.c,
    task: reader.session.task!,
    version: saved.version,
  };
  assert.deepEqual(a.read(signal, [safe], bound).hints, [rule.hint]);
  assert.deepEqual(read({ rule: safe }), empty);
  assert.equal(a.store(grants), 1);
});

test("source invalidation deletes dependent approvals in the same transaction", (t) => {
  for (const action of [
    "dispute",
    "recheck",
    "edit",
    "claim",
    "delete",
    "disable",
    "withdraw",
    "expire",
  ]) {
    const { a, approve, read } = sharing(t);
    assert.ok(approve());
    if (action === "dispute")
      assert.equal(
        a.verify({
          ...rule,
          measure: (target) => ({ target, expected: 5, before: 3, after: 4 }),
        }),
        "disputed",
      );
    else if (action === "recheck")
      assert.equal(a.verify({ ...rule, revision: 2 }), "verified");
    else if (action === "expire")
      assert.equal(a.at(Date.now() + 30 * 86400000, grants), 0);
    else
      a.store((s) => {
        if (action === "edit")
          correct(s, a.scope, a.repo.revision, a.source, { next: "New facts" });
        if (action === "claim")
          assert.equal(
            claim(s, a.scope, a.repo.revision, a.source, "viewer").status,
            "claimed",
          );
        if (action === "delete") forget(s, a.scope, a.source);
        if (action === "disable") disable(s);
        if (action === "withdraw") setLearning(s, a.repo.project, false);
        assert.equal(grants(s), 0);
      });
    assert.equal(a.store(grants), 0);
    assert.deepEqual(read(), empty);
  }
});

test("a missing or incompatible source never falls back to the earlier result", (t) => {
  const { a, approve, read, expected } = sharing(t);
  assert.ok(approve());
  assert.deepEqual(read(), expected);
  renameSync(a.home, a.home + "-offline");
  assert.deepEqual(read(), empty);
  renameSync(a.home + "-offline", a.home);
  assert.deepEqual(read(), expected);
  a.git("-C", "demo", "commit", "--allow-empty", "-qm", "Change source");
  assert.deepEqual(read(), empty);
  a.store((s) => s.db.exec("DROP TRIGGER lesson_retracted"));
  assert.throws(() => a.store(grants), /Incompatible/);
  assert.deepEqual(read(), empty);
});

test("re-enabling the recipient requires a separate new approval", (t) => {
  const { b, p, approve, read, expected } = sharing(t);
  assert.ok(approve());
  const epoch = b.store((s) => {
    setLearning(s, b.repo.project, false);
    setLearning(s, b.repo.project, true);
    return learningEpoch(s, b.repo.project);
  });
  assert.deepEqual(read(), empty);
  const again = () => readShare(p, { ...b.bound, epoch }, signal);
  assert.deepEqual(again(), empty);
  assert.ok(approve());
  assert.deepEqual(again(), expected);
  assert.deepEqual(read(), empty);
  b.allow("claude", false);
  assert.deepEqual(again(), empty);
});

test("a revoked reader and a replaced task version cannot use a live grant", (t) => {
  const { b, p, approve, read } = sharing(t);
  assert.ok(approve());
  assert.deepEqual(readShare(p, { ...b.bound, version: 0 }, signal), empty);
  assert.deepEqual(
    readShare(p, { ...b.bound, task: b.context.task }, signal),
    empty,
  );
  b.reader.close();
  assert.deepEqual(read(), empty);
});
