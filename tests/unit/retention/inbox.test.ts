import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { configure, disable } from "../../../server/projects/configure.ts";
import {
  learningEpoch,
  setLearning,
} from "../../../server/projects/learning.ts";
import { setProposalWriter } from "../../../server/projects/proposal-writers.ts";
import { access, type Store } from "../../../server/store/access.ts";
import { hasInbox, initializeInbox } from "../../../server/store/inbox.ts";
import { read } from "../../../server/store/read.ts";
import { submitProposal } from "../../../server/lessons/inbox/submit.ts";
import { previewInbox } from "../../../server/lessons/inbox/preview.ts";
import { dismissProposal } from "../../../server/lessons/inbox/dismiss.ts";
import { candidateFixture } from "../lessons/fixture.ts";
import { inboxFixture } from "../lessons/inbox/fixture.ts";

const month = 30 * 86400000;
const populated = { pending: 1, markers: 1, writers: 1, saved: 1 };
const savedOnly = { pending: 0, markers: 0, writers: 0, saved: 1 };

function counts({ db }: Store) {
  return {
    ...db
      .prepare(
        `SELECT
    (SELECT count(*) FROM lesson_pending) pending,
    (SELECT count(*) FROM lesson_dismissals) markers,
    (SELECT count(*) FROM proposal_writers) writers,
    (SELECT count(*) FROM lesson_saved) saved`,
      )
      .get(),
  };
}

// A later review operation will own deliberate saves. This fixture only
// establishes their retention contract, without granting proof or sharing.
function populate(p: ReturnType<typeof inboxFixture>, at: number) {
  const { home, repo, origin, raw, host } = p;
  const { epoch, tree, root } = origin;
  const clock = () => at;
  assert.equal(submitProposal(origin, raw, host, clock), "accepted");
  const { token } = previewInbox(origin, clock)!.pending[0];
  assert.equal(dismissProposal(origin, token, clock), true);
  const other = { ...raw, problem: "Dropped two batches" };
  assert.equal(submitProposal(origin, other, host, clock), "accepted");
  access(
    home,
    repo.project,
    ({ db }) => {
      db.prepare(
        `INSERT INTO lesson_saved
     (id,epoch,tree,root,saved,token,version,operation,symptom,problem,fix,"check")
     VALUES(?,?,?,?,?,?,1,'test','incomplete-result','Omitted nested cases',
       'Include all nested suites','Compared every selected case with the manifest')`,
      ).run(randomUUID(), epoch, tree, root, at, randomUUID());
    },
    false,
    at,
  );
}

function acrossWait(boundary: number) {
  let samples = 0;
  return () => (samples++ === 0 ? boundary - 1 : boundary);
}

test("pending and dismissed items expire at their own cutoffs, including while waiting for the lock", (t) => {
  const { home, repo, origin, raw, host } = inboxFixture(t);
  const created = Date.now(),
    dismissed = created + 1000;
  const end = created + month,
    markerEnd = dismissed + month;
  const at = (now: number) => () => now;
  const snapshot = (now: number) => previewInbox(origin, at(now))!;
  const visible = (now: number) => snapshot(now).pending;
  const stored = () => read(home, repo.project, counts);
  assert.equal(submitProposal(origin, raw, host, at(created)), "accepted");
  const token = visible(created)[0].token;
  const other = { ...raw, problem: "Skipped the final page" };
  assert.equal(submitProposal(origin, other, host, at(dismissed)), "accepted");
  const otherToken = visible(dismissed).find(
    (item) => item.token !== token,
  )!.token;
  assert.equal(dismissProposal(origin, otherToken, at(dismissed)), true);
  assert.equal(visible(end - 1)[0].token, token);
  assert.deepEqual(visible(end), []);
  assert.deepEqual(stored(), { pending: 1, markers: 1, writers: 1, saved: 0 });
  assert.equal(dismissProposal(origin, token, acrossWait(end)), false);
  const markerOnly = { pending: 0, markers: 1, writers: 1, saved: 0 };
  assert.deepEqual(stored(), markerOnly);
  const replay = (clock: () => number) =>
    submitProposal(origin, other, host, clock);
  assert.equal(replay(at(markerEnd - 1)), "accepted");
  assert.deepEqual(visible(markerEnd - 1), []);
  // Markers are private. Their only visible read effect is capacity.
  access(
    home,
    repo.project,
    ({ db }) => {
      const copy = db.prepare(`INSERT INTO lesson_dismissals
      SELECT epoch,tree,root,?,dismissed,through_serial FROM lesson_dismissals LIMIT 1`);
      for (let i = 1; i < 400; i++) copy.run(String(i));
    },
    false,
    markerEnd - 1,
  );
  assert.equal(snapshot(markerEnd - 1).full, true);
  assert.equal(snapshot(markerEnd).full, false);
  assert.deepEqual(stored(), { ...markerOnly, markers: 400 });
  assert.equal(replay(acrossWait(markerEnd)), "accepted");
  assert.deepEqual(stored(), { pending: 1, markers: 0, writers: 1, saved: 0 });
  assert.equal(visible(markerEnd)[0].card.problem, other.problem);
  assert.notEqual(visible(markerEnd)[0].token, otherToken);
});

test("maintenance expires drafts and markers at thirty days without deleting private saves", (t) => {
  const p = inboxFixture(t);
  const { home, repo, origin } = p;
  const at = Date.now();
  populate(p, at);
  const maintain = (now: number) =>
    access(home, repo.project, counts, false, now);
  assert.deepEqual(maintain(at + month - 1), populated);
  assert.deepEqual(maintain(at + month), { ...savedOnly, writers: 1 });
  access(
    home,
    repo.project,
    (s) => setProposalWriter(s, origin, false),
    false,
    at + month,
  );
  assert.deepEqual(read(home, repo.project, counts), savedOnly);
});

test("withdrawal and disable erase all inbox state without erasing ordinary checkpoints", (t) => {
  for (const action of ["withdraw", "disable"]) {
    const p = inboxFixture(t);
    const { home, repo, origin, run } = p;
    const { project } = repo;
    const { id } = run("checkpoint", { next: "Keep this checkpoint" }) as {
      id: string;
    };
    populate(p, Date.now());
    const empty = { pending: 0, markers: 0, writers: 0, saved: 0 };
    access(home, project, (s) => {
      assert.deepEqual(counts(s), populated);
      if (action === "withdraw") setLearning(s, project, false);
      else disable(s);
      assert.deepEqual(counts(s), empty);
    });
    if (action === "disable") configure(home, repo, false);
    access(home, project, (s) => {
      assert.ok(hasInbox(s.db));
      assert.equal(learningEpoch(s, project), undefined);
      setLearning(s, project, true);
      assert.notEqual(learningEpoch(s, project), origin.epoch);
      assert.deepEqual(counts(s), empty);
      assert.ok(
        s.db
          .prepare("SELECT 1 FROM records WHERE id=? AND kind='checkpoint'")
          .get(id),
      );
    });
  }
});

test("candidate expiry is unchanged in an inbox-enabled database", (t) => {
  const p = candidateFixture(t);
  assert.equal(p.submit(), "candidate");
  const snapshot = p.snapshot();
  p.store((s) => initializeInbox(s.db));
  assert.equal(p.store(p.count), 1);
  assert.equal(p.at(Date.now() + month, p.count), 0);
  assert.deepEqual(p.snapshot(), snapshot);
});
