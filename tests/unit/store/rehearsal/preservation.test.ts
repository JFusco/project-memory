import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { registrations } from "../../../../server/projects/proposal-registry.ts";
import { queueFile } from "../../../../server/store/desktop-queue.ts";
import { readRoster } from "../../../../server/store/proposal-roster.ts";
import { verifyTaskApproval } from "./task-approval.ts";
import { seed } from "./fixture.ts";
import { capture, restore, type Source } from "./generation.ts";
import { verifyExpiry } from "./expiry.ts";

function records(source: Source, ...tables: string[]) {
  const db = new DatabaseSync(source.file, { readOnly: true });
  try {
    assert.equal(db.prepare("PRAGMA foreign_key_check").get(), undefined);
    if (source.role === "project") {
      assert.equal(
        db.prepare("SELECT 1 FROM sessions WHERE active=1").get(),
        undefined,
        "A synthetic writer is still active",
      );
    }
    return Object.fromEntries(
      tables.map((name) => [
        name,
        db.prepare("SELECT * FROM " + name + " ORDER BY rowid").all(),
      ]),
    );
  } finally {
    db.close();
  }
}

function evidence([
  inbox,
  proof,
  recipient,
  tasks,
  roster,
  queue,
]: readonly Source[]) {
  return {
    inbox: records(inbox, "lesson_saved", "lesson_pending", "proposal_writers"),
    proof: records(
      proof,
      "lesson_candidates",
      "lesson_proofs",
      "lesson_shares",
      "lesson_decision",
    ),
    recipient: records(recipient, "project", "lesson_policy"),
    tasks: records(
      tasks,
      "records",
      "handoff_selection",
      "handoff_grants",
      "handoff_drafts",
    ),
    roster: records(roster, "roster").roster,
    queue: records(
      queue,
      "desktop_clock",
      "desktop_sources",
      "desktop_drafts",
      "desktop_rate",
    ),
  };
}

test("a restored generation preserves pending work without replacing approved handoffs", async (t) => {
  const { root, sources, inbox, proof, drafts } = await seed(t);
  const before = evidence(sources);
  const approval = readRoster(inbox.directory, registrations);
  const location = queueFile(inbox.directory).location;
  const generation = await capture(sources, join(root, "pristine"));
  const restored = await restore(generation, join(root, "working"));
  const copy = evidence(restored);
  assert.deepEqual(copy, before);

  assert.deepEqual(
    copy.inbox.lesson_saved.map((row) => row.fix),
    [inbox.fix],
  );
  const [pending] = copy.inbox.lesson_pending;
  assert.equal(pending.problem, inbox.pending.problem);
  assert.equal(pending.writer_stamp, approval[0].writers[0].stamp);
  assert.equal(copy.inbox.proposal_writers[0].stamp, pending.writer_stamp);
  assert.deepEqual(registrations(String(copy.roster[0].body)), approval);
  const [marker, draft] = copy.queue.desktop_drafts;
  assert.equal(marker.state, "saved");
  assert.equal(marker.problem, null);
  assert.equal(draft.state, "draft");
  assert.equal(draft.problem, inbox.desktop.problem);
  assert.equal(draft.stamp, copy.queue.desktop_sources[0].stamp);

  assert.equal(copy.proof.lesson_candidates[0].source, proof.a.source);
  assert.equal(copy.proof.lesson_proofs[0].source, proof.a.source);
  const [share] = copy.proof.lesson_shares;
  assert.equal(share.source, proof.a.source);
  assert.equal(share.destination, copy.recipient.project[0].id);
  assert.equal(share.destination, proof.b.repo.project);

  const [head] = copy.tasks.handoff_selection;
  assert.equal(head.task, drafts.task);
  assert.equal(head.version, 1);
  const [local, granted] = copy.tasks.handoff_drafts;
  assert.equal(local.stamp, local.writer);
  const historicalGrant = copy.tasks.handoff_grants.find(
    (item) => item.agent === "codex",
  );
  assert.ok(historicalGrant);
  assert.equal(granted.stamp, historicalGrant.stamp);
  const [approved] = copy.tasks.records;
  assert.equal(head.checkpoint, approved.id);
  assert.equal(JSON.parse(String(approved.content)).next, drafts.approved);
  assert.deepEqual(
    copy.tasks.handoff_drafts.map(({ agent, checkpoint, note }) => [
      agent,
      checkpoint,
      JSON.parse(String(note)).next,
    ]),
    [
      ["desktop-progress", approved.id, drafts.progress],
      ["codex", approved.id, drafts.pending],
    ],
  );

  verifyExpiry(restored, location);

  const reconciliation = await restore(generation, join(root, "reconcile"));
  const home = dirname(reconciliation[3].file);
  verifyTaskApproval(home, drafts.repo, historicalGrant.stamp);

  const fresh = await restore(generation, join(root, "fresh"));
  assert.deepEqual(evidence(fresh), before);
  assert.deepEqual(evidence(sources), before);
});
