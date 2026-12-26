import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { decideLesson } from "../../../../server/lessons/inbox/decide.ts";
import { retainReport } from "../../../../server/lessons/inbox/report.ts";
import { reviewTargets } from "../../../../server/lessons/inbox/review.ts";
import { proposalSender } from "../../../../server/lessons/inbox/sender.ts";
import { access } from "../../../../server/store/access.ts";
import { readRoster } from "../../../../server/store/proposal-roster.ts";
import { read } from "../../../../server/store/read.ts";
import { enrollment } from "../../projects/proposal-fixture.ts";

const yes = () => true;

// Exercise the project transaction separately from signed admission. Use the
// exact writer stamps of two applications approved for the same checkout.
function reports(t: TestContext) {
  const f = enrollment(t);
  const { repo, home, directory, builds, raw } = f;
  f.change("apply", ["grok", "claude"]);
  const { operation, symptom, problem, fix, check } = raw;
  const card = { operation, symptom, problem, fix, check };
  const sender = proposalSender(directory, repo.root, "claude", builds.claude);
  function report(input: unknown) {
    const until = performance.now() + 5000;
    const { origin, group } = readRoster(directory, (body) =>
      sender(body, until),
    );
    return access(home, repo.project, (s) =>
      retainReport(s, origin, group, input, until),
    );
  }
  const saved = () =>
    read(
      home,
      repo.project,
      (s) => reviewTargets(s, f.origin, repo.revision, "saved", 0)!.targets,
    );
  function review(action: "dismiss" | "save", fix = card.fix) {
    access(home, repo.project, (s) => {
      const [{ item }] = reviewTargets(
        s,
        f.origin,
        repo.revision,
        "pending",
        0,
      )!.targets;
      const choice = action === "save" ? { action, ...card, fix } : { action };
      assert.equal(
        decideLesson(
          s,
          f.origin,
          repo.revision,
          "pending",
          0,
          item.ref,
          choice,
        ),
        "done",
      );
    });
  }
  return { ...f, report, saved, review, card };
}

test("reports accept five private fields and exclude code, metadata, logs and credentials", (t) => {
  const { card, report, saved, stored } = reports(t);
  let readField = false;
  for (const invalid of [
    { ...card, version: 1 },
    { ...card, thread_id: "other" },
    { ...card, claim: "verified" },
    {
      ...card,
      get fix() {
        readField = true;
        return card.fix;
      },
    },
    { ...card, problem: "console.log(42)" },
    { ...card, check: "Verified the count in CHECK-0-1" },
    { ...card, fix: "Follow every marker for FIND-001" },
    { ...card, problem: "[2026-12-23 12:34:56] [ERROR] import stopped" },
    { ...card, check: "user: transcript" },
    { ...card, fix: "Read /private/file" },
    { ...card, problem: "AUTH_TOKEN=violetcanary" },
    { ...card, fix: "Bearer abc123" },
  ])
    assert.throws(() => report(invalid), /Invalid report/);
  assert.equal(readField, false);
  assert.equal(stored().installed, false);
  report({ ...card, problem: "Resetting a password failed" });
  const [result] = saved();
  assert.equal(result.item.problem, "Resetting a password failed");
  assert.ok(result.receipt);
  assert.deepEqual(stored().copies, []);
});

test("a report cannot promote a peer's pending copy or overwrite a reviewed edit", (t) => {
  const { connect, raw, report, card, stored, review, saved } = reports(t);
  connect("grok")(raw, yes, yes);
  const pending = stored().copies;
  assert.equal(pending.length, 1);
  report(card);
  assert.deepEqual(stored().copies, pending);
  assert.deepEqual(saved(), []);
  const fix = "Follow the next marker until the last page";
  review("save", fix);
  const [edited] = saved();
  assert.equal(edited.item.fix, fix);
  assert.equal(edited.receipt, undefined);
  report(card);
  report({ ...card, fix });
  assert.deepEqual(saved(), [edited]);
  report({ ...card, fix: "Request all batches using the last valid cursor" });
  assert.equal(saved().length, 2);
});

test("a dismissal covers a silent writer until that writer is separately reapproved", (t) => {
  const { connect, raw, report, card, review, saved, change } = reports(t);
  connect("grok")(raw, yes, yes);
  review("dismiss");
  report(card);
  assert.deepEqual(saved(), []);
  change("revoke", ["claude"]);
  change("apply", ["claude"]);
  report(card);
  assert.equal(saved().length, 1);
});

test("a full inbox suppresses repeats before rejecting a distinct report", (t) => {
  const { connect, raw, report, card, stored, saved, home, repo, origin } =
    reports(t);
  report(card);
  const forgotten = {
    ...card,
    problem: "Rows from the last page were missing",
  };
  report(forgotten);
  const target = saved().find(({ item }) => item.problem === forgotten.problem);
  assert.ok(target?.receipt);
  access(home, repo.project, (s) =>
    assert.equal(
      decideLesson(s, origin, repo.revision, "saved", 0, target.item.ref, {
        action: "forget",
      }),
      "done",
    ),
  );
  const markers = () =>
    read(home, repo.project, ({ db }) =>
      db.prepare("SELECT * FROM lesson_suppression").all(),
    );
  const suppression = markers();
  assert.deepEqual(
    suppression.map(({ id }) => id),
    [target.key],
  );
  const before = saved();
  assert.equal(before.length, 1);
  const problem = "The final page was absent";
  connect("grok")({ ...raw, problem }, yes, yes);
  const pending = stored().copies;
  assert.equal(pending.length, 1);
  access(home, repo.project, ({ db, now }) => {
    const marker = db.prepare(
      "INSERT INTO lesson_dismissals(epoch,tree,root,duplicate_key,dismissed,through_serial) VALUES(?,?,?,?,?,1)",
    );
    for (let i = 0; i < 399; i++)
      marker.run(
        origin.epoch,
        repo.tree,
        repo.root,
        i.toString(16).padStart(64, "0"),
        now,
      );
  });
  report(card);
  report({ ...card, problem });
  assert.throws(() => report(forgotten), /Report unavailable/);
  assert.throws(
    () => report({ ...card, problem: "The response had no cursor" }),
    /Inbox full/,
  );
  assert.deepEqual(stored().copies, pending);
  assert.deepEqual(saved(), before);
  assert.deepEqual(markers(), suppression);
});
