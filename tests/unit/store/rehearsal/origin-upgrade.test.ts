import assert from "node:assert/strict";
import { test } from "node:test";
import { inboxCard, savedId } from "../../../../server/lessons/inbox/card.ts";
import { decideLesson } from "../../../../server/lessons/inbox/decide.ts";
import { inventoryClaim } from "../../../../server/lessons/inbox/provenance.ts";
import { reviewTargets } from "../../../../server/lessons/inbox/review.ts";
import { insertPrivateLesson } from "../../../../server/lessons/inbox/save.ts";
import {
  learningEpoch,
  setLearning,
} from "../../../../server/projects/learning.ts";
import { hasDrafts } from "../../../../server/store/drafts.ts";
import { hasOrigin } from "../../../../server/store/origin.ts";
import { selection } from "../../../../server/store/selection.ts";
import { rule } from "../../lessons/proof.ts";
import { layouts } from "./layout.ts";
import { example, originProject } from "./origin-project.ts";

test("all 18 origin upgrades retain review, expiry, proof links and later writes", (t) => {
  const { p, scope, restore, end } = originProject(t);
  const { project, revision } = scope;
  const { card, key } = inboxCard(scope, {
    ...example,
    problem: "One test suite was missing",
  })!;
  let checked = 0;
  for (const { version, variant, origin, id } of layouts()) {
    if (!origin) continue;
    restore(version, variant);
    const proof = [9, 10, 12, 13].includes(version);
    const shared = [10, 13].includes(version);
    p.store((s) => {
      assert.equal(hasOrigin(s.db), false, id);
      assert.equal(hasDrafts(s.db), variant !== "absent", id);
      insertPrivateLesson(s, scope, key, card, "reported");
    });
    assert.deepEqual(p.read().hints, proof ? [rule.hint] : [], id);
    p.at(end - 1, (s) => {
      assert.equal(
        reviewTargets(s, scope, revision, "pending", 0)!.targets.length,
        2,
        id,
      );
    });
    p.at(end, (s) => {
      const { db } = s;
      assert.equal(
        db.prepare("PRAGMA user_version").get()?.user_version,
        version,
        id,
      );
      assert.equal(hasOrigin(db), true, id);
      assert.equal(selection(db, p.scope).checkpoint, p.source, id);
      if (proof)
        assert.equal(
          db.prepare("SELECT source FROM lesson_proofs").get()?.source,
          p.source,
          id,
        );
      if (shared)
        assert.equal(
          db.prepare("SELECT source FROM lesson_shares").get()?.source,
          p.source,
          id,
        );
      const pending = reviewTargets(s, scope, revision, "pending", 0)!.targets;
      assert.equal(pending.length, 1, id);
      assert.equal(pending[0].item.problem, example.problem, id);
      assert.equal(
        db.prepare("SELECT count(*) n FROM lesson_pending").get()?.n,
        1,
        id,
      );
      const { problem, fix, check } = example;
      assert.equal(
        decideLesson(s, scope, revision, "pending", 0, pending[0].item.ref, {
          action: "save",
          problem,
          fix,
          check,
          ...(version >= 11 ? { claim: inventoryClaim } : {}),
        }),
        "done",
        id,
      );
    });
    p.at(end + 1, (s) => {
      const { db } = s;
      const saved = reviewTargets(s, scope, revision, "saved", 0)!.targets;
      assert.deepEqual(
        saved.map((x) => x.item.problem).sort(),
        [example.problem, card.problem].sort(),
        id,
      );
      for (const row of saved)
        assert.equal(
          Boolean(row.receipt),
          row.item.problem === card.problem,
          id,
        );
      if (version >= 11)
        assert.equal(
          db.prepare("SELECT claim FROM lesson_provenance").get()?.claim,
          inventoryClaim,
          id,
        );
      const report = saved.find((row) => row.receipt)!;
      assert.equal(
        decideLesson(s, scope, revision, "saved", 0, report.item.ref, {
          action: "forget",
        }),
        "done",
        id,
      );
      assert.equal(
        db.prepare("SELECT 1 FROM lesson_origin").get(),
        undefined,
        id,
      );
      assert.deepEqual(
        db
          .prepare("SELECT id FROM lesson_suppression")
          .all()
          .map((r) => r.id),
        [savedId(scope, key)],
        id,
      );
      assert.deepEqual(
        reviewTargets(s, scope, revision, "saved", 0)!.targets.map(
          (row) => row.item.problem,
        ),
        [example.problem],
        id,
      );
      setLearning(s, project, false);
      for (const table of [
        "lesson_saved",
        "lesson_origin",
        "lesson_suppression",
        "lesson_candidates",
        "proposal_writers",
        ...(version >= 11 ? ["lesson_provenance"] : []),
        ...(proof ? ["lesson_proofs"] : []),
        ...(shared ? ["lesson_shares"] : []),
      ])
        assert.equal(db.prepare("SELECT 1 FROM " + table).get(), undefined, id);
    });
    const fresh = p.at(end + 2, (s) => {
      setLearning(s, project, true);
      const epoch = learningEpoch(s, project)!;
      assert.notEqual(epoch, scope.epoch, id);
      const next = { ...scope, epoch };
      insertPrivateLesson(s, next, key, card, "reported");
      return next;
    });
    p.at(end + 3, (s) => {
      assert.equal(
        reviewTargets(s, fresh, revision, "saved", 0)!.targets[0].item.problem,
        card.problem,
        id,
      );
      assert.equal(hasDrafts(s.db), variant !== "absent", id);
      if (variant !== "absent")
        assert.equal(
          s.db.prepare("SELECT agent FROM handoff_drafts").get()?.agent,
          variant === "local" ? "desktop-progress" : "claude",
          id,
        );
      assert.equal(
        s.db.prepare("PRAGMA user_version").get()?.user_version,
        version,
        id,
      );
      assert.ok(s.db.prepare("SELECT 1 FROM lesson_origin").get(), id);
      setLearning(s, project, false);
      for (const table of [
        "lesson_origin",
        "lesson_saved",
        "lesson_suppression",
      ])
        assert.equal(
          s.db.prepare("SELECT 1 FROM " + table).get(),
          undefined,
          id,
        );
      assert.deepEqual(s.db.prepare("PRAGMA foreign_key_check").all(), [], id);
    });
    checked++;
  }
  assert.equal(checked, 18);
});
