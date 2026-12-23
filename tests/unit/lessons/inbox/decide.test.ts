import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { inboxFixture } from "./fixture.ts";
import { lessonDraft, reviewDraft } from "../../../../server/lessons/draft.ts";
import { dismissProposal } from "../../../../server/lessons/inbox/dismiss.ts";
import { previewInbox } from "../../../../server/lessons/inbox/preview.ts";
import {
  decideLesson,
  type LessonChoice,
} from "../../../../server/lessons/inbox/decide.ts";
import {
  reviewPage,
  type ReviewKind,
} from "../../../../server/lessons/inbox/review.ts";
import { inboxCard } from "../../../../server/lessons/inbox/card.ts";
import { decisionTime } from "../../../../server/lessons/inbox/scope.ts";
import { submitProposal } from "../../../../server/lessons/inbox/submit.ts";
import { digest, identity } from "../../../../server/projects/identity.ts";
import { setProposalWriter } from "../../../../server/projects/proposal-writers.ts";
import {
  learningEpoch,
  setLearning,
} from "../../../../server/projects/learning.ts";
import { access } from "../../../../server/store/access.ts";
import { read } from "../../../../server/store/read.ts";

const month = 30 * 86400000;

test("save consumes one checkout's equivalent copies and suppresses the original until forget, even after an edit", (t) => {
  const { home, origin, host, raw, git, root } = inboxFixture(t);
  const { project, revision } = origin;
  const peer = { ...origin, agent: "codex", stamp: randomUUID() };
  const path = join(root, "linked");
  git("-C", origin.root, "worktree", "add", "--detach", path, "HEAD");
  const sibling = { ...origin, ...identity(path), stamp: randomUUID() };
  let now = Date.now();
  const submit = (writer: typeof origin) =>
    submitProposal(
      writer,
      raw,
      {
        current: () => writer,
        initial: () => ({
          ...host.initial()!,
          writers: [origin, peer, sibling],
        }),
      },
      () => now,
    );
  const page = (kind: ReviewKind, source = origin) =>
    read(
      home,
      project,
      (s) => reviewPage(s, source, source.revision, kind, 0),
      now,
    );
  const decide = (
    kind: ReviewKind,
    ref: string,
    choice: LessonChoice,
    source = origin,
  ) =>
    access(
      home,
      project,
      (s) => decideLesson(s, source, source.revision, kind, 0, ref, choice),
      false,
      now,
    );
  const edit: LessonChoice = {
    action: "save",
    operation: "query",
    symptom: "unexpected-value",
    problem: raw.problem,
    fix: "Follow the cursor through every page",
    check: raw.check,
  };
  assert.equal(submit(origin), "accepted");
  const single = page("pending").items[0];
  assert.equal(submit(peer), "accepted");
  assert.equal(submit(sibling), "accepted");
  const [group] = page("pending").items;
  assert.deepEqual(group.agents, ["claude", "codex"]);
  assert.equal(group.sameRevision, true);
  assert.equal(decide("pending", single.ref, edit), "stale");
  assert.equal(decide("pending", group.ref, edit, sibling), "stale");
  assert.equal(decide("pending", group.ref, edit), "done");
  assert.equal(decide("pending", group.ref, edit), "stale");
  assert.deepEqual(page("pending").items, []);
  const siblingDraft = page("pending", sibling).items[0];
  assert.equal(siblingDraft.fix, raw.fix);
  const saved = page("saved").items;
  assert.equal(saved.length, 1);
  assert.equal(saved[0].fix, edit.fix);
  assert.equal(saved[0].operation, edit.operation);
  assert.equal(saved[0].symptom, edit.symptom);
  assert.deepEqual(saved[0].agents, []);
  assert.equal(saved[0].sameRevision, null);
  const record = read(home, project, ({ db }) =>
    db.prepare("SELECT * FROM lesson_saved").get()!,
  );
  assert.equal(
    record.id,
    digest(
      JSON.stringify([
        "lesson-saved-v1",
        project,
        origin.epoch,
        origin.tree,
        origin.root,
        inboxCard(origin, raw)!.key,
      ]),
    ),
  );
  assert.ok(!JSON.stringify(record).includes(raw.fix));
  assert.ok(!JSON.stringify(saved).includes(String(record.id)));
  assert.ok(!JSON.stringify(saved).includes(String(record.token)));
  assert.equal(
    decide(
      "pending",
      siblingDraft.ref,
      { action: "save", problem: raw.problem, fix: raw.fix, check: raw.check },
      sibling,
    ),
    "done",
  );
  const linked = page("saved", sibling).items;
  assert.equal(linked.length, 1);
  assert.equal(linked[0].fix, raw.fix);
  assert.deepEqual(page("saved").items, saved);
  assert.deepEqual(page("pending", sibling).items, []);
  assert.equal(
    decide("saved", saved[0].ref, { action: "forget" }, sibling),
    "stale",
  );
  now += month + 1;
  git("-C", origin.root, "commit", "--allow-empty", "-qm", "later");
  const fresh = { ...origin, revision: identity(origin.root).revision };
  assert.notEqual(fresh.revision, revision);
  fresh.stamp = access(
    home,
    project,
    (s) => setProposalWriter(s, origin, true)!,
    false,
    now,
  );
  assert.equal(submit(fresh), "accepted");
  assert.equal(submit({ ...peer, revision: fresh.revision }), "accepted");
  assert.deepEqual(page("pending", fresh).items, []);
  const retained = page("saved", fresh).items[0];
  assert.equal(retained.fix, edit.fix);
  const forget = { action: "forget" } as const;
  assert.equal(decide("saved", saved[0].ref, forget, fresh), "stale");
  assert.equal(decide("saved", retained.ref, forget, fresh), "done");
  assert.deepEqual(page("saved", fresh).items, []);
  assert.deepEqual(page("saved", sibling).items, linked);
  assert.equal(submit(fresh), "accepted");
  const replacement = page("pending", fresh).items[0];
  assert.equal(decide("pending", replacement.ref, edit, fresh), "done");
  assert.equal(decide("saved", retained.ref, forget, fresh), "stale");
  const lastSave = page("saved", fresh).items[0];
  assert.equal(lastSave.fix, edit.fix);
  access(home, project, (s) => setLearning(s, project, false), false, now);
  assert.equal(
    read(
      home,
      project,
      (s) => s.db.prepare("SELECT count(*) n FROM lesson_saved").get()?.n,
    ),
    0,
  );
  const renewed = access(
    home,
    project,
    (s) => {
      setLearning(s, project, true);
      const next = { ...fresh, epoch: learningEpoch(s, project)! };
      return { ...next, stamp: setProposalWriter(s, next, true)! };
    },
    false,
    now,
  );
  assert.notEqual(renewed.epoch, fresh.epoch);
  assert.equal(submit(fresh), "unavailable");
  assert.equal(decide("saved", lastSave.ref, forget, fresh), "stale");
  assert.deepEqual(page("saved", renewed).items, []);
  assert.equal(submit(renewed), "accepted");
  assert.equal(page("pending", renewed).items[0].fix, raw.fix);
});

test("invalid edits, altered display text, expired sources and obsolete consent cannot consume a draft", (t) => {
  const { origin, home, host, raw } = inboxFixture(t);
  const now = Date.now();
  const { project, revision } = origin;
  assert.equal(
    submitProposal(origin, raw, host, () => now),
    "accepted",
  );
  const save: LessonChoice = {
    action: "save",
    problem: raw.problem,
    fix: raw.fix,
    check: raw.check,
  };
  access(
    home,
    project,
    (s) => {
      const item = () => reviewPage(s, origin, revision, "pending", 0).items[0];
      const choose = (choice: LessonChoice, ref: string) =>
        decideLesson(s, origin, revision, "pending", 0, ref, choice);
      const before = item();
      assert.equal(choose({ action: "forget" }, before.ref), "stale");
      for (const patch of [
        { operation: "observe" },
        { symptom: "wrong" },
        { problem: "" },
        { fix: raw.problem },
        { fix: "file/path" },
        { check: "Didn't test" },
        { problem: "a".repeat(241) },
      ])
        assert.equal(choose({ ...save, ...patch }, before.ref), "invalid-edit");
      assert.deepEqual(item(), before);
      s.db
        .prepare("UPDATE lesson_pending SET fix=?")
        .run(raw.fix.toUpperCase());
      const after = item();
      assert.notEqual(before.ref, after.ref);
      assert.equal(choose(save, before.ref), "stale");
      assert.equal(
        decideLesson(
          { ...s, now: now + month },
          origin,
          revision,
          "pending",
          0,
          after.ref,
          save,
        ),
        "stale",
      );
      assert.equal(
        decideLesson(
          s,
          { ...origin, epoch: randomUUID() },
          revision,
          "pending",
          0,
          after.ref,
          save,
        ),
        "stale",
      );
      assert.deepEqual(item(), after);
      assert.deepEqual(reviewPage(s, origin, revision, "saved", 0).items, []);
      assert.equal(choose(save, after.ref), "done");
      const saved = reviewPage(s, origin, revision, "saved", 0).items[0];
      assert.equal(saved.fix, raw.fix);
      assert.equal(
        decideLesson(s, origin, revision, "saved", 0, saved.ref, {
          action: "dismiss",
        }),
        "stale",
      );
    },
    false,
    now,
  );
});

test("expiry during a write wait and withdrawal of an active approval each invalidate the displayed group", (t) => {
  const { home, origin, raw, host } = inboxFixture(t);
  const { project, revision } = origin;
  const peer = { ...origin, agent: "codex", stamp: randomUUID() };
  const start = Date.now();
  const expires = start + month;
  const submit = (writer: typeof origin, time: number) =>
    submitProposal(
      writer,
      raw,
      {
        current: () => writer,
        initial: () => ({ ...host.initial()!, writers: [origin, peer] }),
      },
      () => time,
    );
  assert.equal(submit(origin, start), "accepted");
  assert.equal(submit(peer, start + 1), "accepted");
  const shown = read(
    home,
    project,
    (s) => reviewPage(s, origin, revision, "pending", 0).items[0],
    expires - 1,
  );
  assert.deepEqual(shown.agents, ["claude", "codex"]);
  const save: LessonChoice = {
    action: "save",
    problem: raw.problem,
    fix: raw.fix,
    check: raw.check,
  };
  const previous = access(
    home,
    project,
    (s) => {
      // The write started before the cutoff. Its reservation arrived at the cutoff.
      const locked = { ...s, now: decisionTime(s, () => expires) };
      const decide = (ref: string) =>
        decideLesson(locked, origin, revision, "pending", 0, ref, save);
      assert.equal(decide(shown.ref), "stale");
      const [remaining] = reviewPage(
        locked,
        origin,
        revision,
        "pending",
        0,
      ).items;
      assert.deepEqual(remaining.agents, ["codex"]);
      setProposalWriter(locked, peer, false);
      assert.equal(decide(remaining.ref), "stale");
      assert.deepEqual(
        reviewPage(locked, origin, revision, "pending", 0).items,
        [],
      );
      assert.deepEqual(
        reviewPage(locked, origin, revision, "saved", 0).items,
        [],
      );
      return remaining;
    },
    false,
    expires - 1,
  );
  assert.equal(submit(peer, expires), "unavailable");
  const stamp = access(
    home,
    project,
    (s) => setProposalWriter(s, peer, true)!,
    false,
    expires,
  );
  assert.equal(submit({ ...peer, stamp }, expires), "accepted");
  access(
    home,
    project,
    (s) => {
      const decide = (ref: string) =>
        decideLesson(s, origin, revision, "pending", 0, ref, save);
      const [renewed] = reviewPage(s, origin, revision, "pending", 0).items;
      assert.equal(renewed.fix, previous.fix);
      assert.equal(decide(previous.ref), "stale");
      assert.equal(decide(renewed.ref), "done");
    },
    false,
    expires,
  );
});

for (const action of ["save", "dismiss"] as const) {
  test(
    action +
      " refuses a same-key peer outside the validated group and accepts both copies after review",
    (t) => {
      const { home, origin, raw, host } = inboxFixture(t);
      const { project, revision } = origin;
      const peer = { ...origin, agent: "codex", stamp: randomUUID() };
      const now = Date.now();
      const submit = (writer: typeof origin, time: number) =>
        submitProposal(
          writer,
          raw,
          {
            current: () => writer,
            initial: () => ({ ...host.initial()!, writers: [origin, peer] }),
          },
          () => time,
        );
      assert.equal(submit(origin, now), "accepted");
      const listed = read(
        home,
        project,
        (s) => reviewPage(s, origin, revision, "pending", 0).items[0],
        now,
      );
      const { token } = previewInbox(origin, () => now)!.pending[0];
      assert.ok(!JSON.stringify(listed).includes(token));
      assert.ok(!Object.hasOwn(listed, "group"));
      const { problem, fix, check } = raw;
      const choice: LessonChoice =
        action === "save" ? { action, problem, fix, check } : { action };

      // The peer was approved before listing, so adding its copy leaves the
      // roster unchanged. The copy is first future-dated, then invalid.
      assert.equal(submit(peer, now + 1), "accepted");
      assert.equal(
        dismissProposal(origin, token, () => now),
        false,
      );
      access(
        home,
        project,
        (s) => {
          const page = () => reviewPage(s, origin, revision, "pending", 0);
          const decide = (ref: string) =>
            decideLesson(s, origin, revision, "pending", 0, ref, choice);
          const counts = () =>
            s.db
              .prepare(
                `SELECT
        (SELECT count(*) FROM lesson_pending) pending,
        (SELECT count(*) FROM lesson_saved) saved,
        (SELECT count(*) FROM lesson_dismissals) dismissed`,
              )
              .get()!;
          const unchanged = s.db.prepare(
            "SELECT * FROM lesson_pending ORDER BY token",
          );
          const refuse = (withheld: number) => {
            const before = unchanged.all();
            assert.equal(page().withheld, withheld);
            assert.equal(page().items[0].ref, listed.ref);
            assert.equal(page().items[0].blocked, true);
            assert.equal(decide(listed.ref), "blocked");
            assert.deepEqual(unchanged.all(), before);
            assert.deepEqual(
              { ...counts() },
              { pending: 2, saved: 0, dismissed: 0 },
            );
          };
          refuse(0);
          const revise = s.db.prepare(
            "UPDATE lesson_pending SET created=?,fix=? WHERE writer_stamp=?",
          );
          revise.run(now, "Discarded the cursor", peer.stamp);
          refuse(1);
          revise.run(now, raw.fix, peer.stamp);
          const [both] = page().items;
          assert.equal(both.blocked, false);
          assert.deepEqual(both.agents, ["claude", "codex"]);
          assert.equal(decide(listed.ref), "stale");
          assert.equal(decide(both.ref), "done");
          assert.equal(decide(both.ref), "stale");
          assert.deepEqual(
            { ...counts() },
            {
              pending: 0,
              saved: Number(action === "save"),
              dismissed: Number(action === "dismiss"),
            },
          );
        },
        false,
        now,
      );
    },
  );
}

test("revoking the last writer retains the save and its suppression after renewed approval", (t) => {
  const { home, origin, raw, host } = inboxFixture(t);
  const { project, revision } = origin;
  assert.equal(submitProposal(origin, raw, host), "accepted");
  const saved = access(home, project, (s) => {
    const [{ ref, problem, fix, check }] = reviewPage(
      s,
      origin,
      revision,
      "pending",
      0,
    ).items;
    assert.equal(
      decideLesson(s, origin, revision, "pending", 0, ref, {
        action: "save",
        problem,
        fix,
        check,
      }),
      "done",
    );
    const entries = reviewPage(s, origin, revision, "saved", 0).items;
    assert.equal(entries.length, 1);
    setProposalWriter(s, origin, false);
    return entries;
  });
  assert.equal(submitProposal(origin, raw, host), "unavailable");
  const stamp = access(home, project, (s) => {
    assert.equal(
      s.db.prepare("SELECT count(*) n FROM proposal_writers").get()?.n,
      0,
    );
    assert.deepEqual(reviewPage(s, origin, revision, "saved", 0).items, saved);
    return setProposalWriter(s, origin, true)!;
  });
  const renewed = { ...origin, stamp };
  assert.equal(
    submitProposal(renewed, raw, { ...host, current: () => renewed }),
    "accepted",
  );
  read(home, project, (s) => {
    assert.deepEqual(reviewPage(s, origin, revision, "pending", 0).items, []);
    assert.deepEqual(reviewPage(s, origin, revision, "saved", 0).items, saved);
  });
});

test("only the editor identifies a privacy-rejected field, without returning its text", (t) => {
  const { origin, raw } = inboxFixture(t);
  const { project, tree, revision, epoch } = origin;
  const scope = { project, tree, revision, epoch };
  for (const field of ["problem", "fix", "check"] as const) {
    const refused = { ...raw, [field]: "Read the password prompt" };
    assert.equal(reviewDraft(scope, refused), field);
    assert.equal(lessonDraft(scope, refused), null);
  }
  assert.equal(reviewDraft(scope, { ...raw, extra: "invalid" }), null);
  assert.ok(lessonDraft(scope, raw));
});
