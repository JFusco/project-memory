import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { resumeFor } from "../../../../server/handoffs/resume.ts";
import { lessonChanges } from "../../../../server/lessons/changes.ts";
import { decideLesson } from "../../../../server/lessons/inbox/decide.ts";
import { reviewPage } from "../../../../server/lessons/inbox/review.ts";
import { dismissProposal } from "../../../../server/lessons/inbox/dismiss.ts";
import { previewInbox } from "../../../../server/lessons/inbox/preview.ts";
import { submitProposal } from "../../../../server/lessons/inbox/submit.ts";
import { lessonSummaries } from "../../../../server/lessons/summaries.ts";
import { configure } from "../../../../server/projects/configure.ts";
import { permission } from "../../../../server/projects/grants.ts";
import { projectRecords } from "../../../../server/retrieval/project.ts";
import { read } from "../../../../server/store/read.ts";
import { request } from "../../../../server/viewer/request.ts";
import { dashboard } from "../../../../server/viewer/dashboard.ts";
import { rule, signal } from "../proof.ts";
import { sharing } from "../sharing/fixture.ts";

test("a draft matching a verified, shared signal stays in the local inbox", (t) => {
  const shared = sharing(t);
  assert.ok(shared.approve());
  const { a } = shared;
  const { home, repo } = a;
  const { tree, root, project, revision } = repo;
  const epoch = a.context.epoch!;
  // This writer has no saved-task access. The existing connections do.
  const writer = {
    tree,
    root,
    agent: "grok",
    provider: "fixture",
    stamp: randomUUID(),
  };
  const origin = { home, project, epoch, revision, ...writer };
  const host = {
    current: () => origin,
    initial: () => ({ home, project, epoch, writers: [writer] }),
  };
  const raw = {
    ...signal,
    problem: "Skipped the jasper batch",
    fix: "Follow the jasper continuation marker",
    check: "Reconciled jasper page totals",
  };
  configure(home, repo, true);
  const capture = (eventId: string) =>
    a.run("observe", {
      agent: "claude",
      native: "first",
      mode: "interactive",
      kind: "stop",
      eventId,
    });
  assert.deepEqual(capture("before"), { captured: true });
  const since = Date.now();
  const now = since + 100;
  t.mock.method(Date, "now", () => now);

  function existingReaders() {
    const snapshots = read(home, project, (s) => ({
      records: projectRecords(s),
      lookup: s.db
        .prepare("SELECT rowid,content FROM lookup ORDER BY rowid")
        .all(),
      matches: s.db
        .prepare("SELECT rowid FROM lookup WHERE lookup MATCH ?")
        .all("jasper"),
      lessons: lessonSummaries(s, repo),
      changes: lessonChanges(s, repo, since),
      handoff: resumeFor(s, repo, a.scope),
      owner: permission(s, a.agent.c),
      reader: permission(s, a.reader.c),
      writer: permission(s, origin),
    }));
    const views = [
      "records",
      "lessons",
      "lessonChangesV1",
      "clientActivity",
      "permissions",
      "catalog",
    ].map((action) => {
      const reply = dashboard(
        {
          action,
          checkout: root,
          source: home,
          ...(action === "lessonChangesV1" ? { since } : {}),
        },
        now,
      );
      assert.ok(reply.ok);
      return reply;
    });
    const paired = request(home, {
      action: "lessons",
      version: 1,
      project,
      tree,
    });
    return {
      ...snapshots,
      views,
      paired,
      recall: a.read(),
      shared: shared.read(),
    };
  }

  const before = existingReaders();
  assert.equal(before.records.items.length, 1);
  assert.ok(before.lookup.length);
  assert.deepEqual(before.matches, []);
  assert.equal(before.lessons.items.length, 1);
  assert.equal(before.lessons.items[0].evidence, "verified");
  assert.equal(before.lessons.items[0].approvals, 1);
  assert.equal(before.changes.newReports, 0);
  assert.equal(before.changes.newChecks, 0);
  assert.deepEqual(before.recall.hints, [rule.hint]);
  assert.deepEqual(before.shared, shared.expected);
  assert.equal(before.handoff.handoff?.next, a.note.next);
  assert.ok(before.owner && before.reader);
  assert.equal(before.writer, undefined);

  assert.equal(submitProposal(origin, raw, host), "accepted");
  const inbox = previewInbox(origin);
  assert.equal(inbox?.pending.length, 1);
  const { token, card } = inbox!.pending[0];
  assert.deepEqual(card, { ...raw, status: "unverified", trust: "untrusted" });
  const key = read(
    home,
    project,
    ({ db }) =>
      db
        .prepare("SELECT duplicate_key FROM lesson_pending WHERE token=?")
        .get(token)?.duplicate_key,
  );
  assert.ok(typeof key === "string" && key.length > 0);
  assert.ok(!JSON.stringify(inbox).includes(key));

  const unchanged = (...privateValues: string[]) => {
    const current = existingReaders();
    const output = JSON.stringify(current);
    for (const hidden of [
      "jasper",
      "agate",
      token,
      key,
      writer.stamp,
      ...privateValues,
    ]) {
      assert.ok(!output.includes(hidden));
    }
    assert.deepEqual(current, before);
  };
  unchanged();
  const pending = read(
    home,
    project,
    (s) => reviewPage(s, origin, revision, "pending", 0).items[0],
  );
  const fix = "Check every agate continuation marker";
  assert.equal(
    a.store((s) =>
      decideLesson(s, origin, revision, "pending", 0, pending.ref, {
        action: "save",
        problem: raw.problem,
        fix,
        check: raw.check,
      }),
    ),
    "done",
  );
  const { item, record } = read(home, project, (s) => ({
    item: reviewPage(s, origin, revision, "saved", 0).items[0],
    record: s.db.prepare("SELECT id,token FROM lesson_saved").get()!,
  }));
  assert.equal(item.fix, fix);
  assert.deepEqual(previewInbox(origin)?.pending, []);
  const hidden = [
    pending.ref,
    item.ref,
    String(record.id),
    String(record.token),
  ];
  unchanged(...hidden);
  assert.equal(
    a.store((s) =>
      decideLesson(s, origin, revision, "saved", 0, item.ref, {
        action: "forget",
      }),
    ),
    "done",
  );
  unchanged(...hidden);
  assert.equal(submitProposal(origin, raw, host), "accepted");
  const replacement = previewInbox(origin)!.pending[0];
  assert.ok(dismissProposal(origin, replacement.token));
  assert.deepEqual(previewInbox(origin)?.pending, []);
  unchanged();
  assert.deepEqual(capture("after"), { captured: true });
  assert.equal(
    a.store((s) => projectRecords(s).items.length),
    2,
  );
});
