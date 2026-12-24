import { test } from "node:test";
import assert from "node:assert/strict";
import { setup } from "../../sessions/chat.ts";
import { ask, type Panel } from "../../../../server/agents/ask/review.ts";

type Project = ReturnType<typeof setup>;
function review(
  p: Project,
  index = 1,
  input?: unknown,
  decide: (p: Panel) => number | null = () => 0,
) {
  const panels: Panel[] = [];
  const response = ask(
    p.home,
    p.repo,
    (panel) => {
      panels.push(panel);
      if (panel.items) return index;
      return decide(panel);
    },
    input,
  );
  const last = panels.at(-1)!;
  return { response, panels, review: last.text?.match(/PM-[a-f0-9]{24}/)?.[0] };
}

test("the invoking IDE gets no private output or power to select or save", (t) => {
  const p = setup(t);
  p.seed();
  const before = p.snapshot();
  const { response, panels, review: ref } = review(p);
  assert.deepEqual(panels[1].items, ["Start new", "Resume · Daily totals"]);
  assert.doesNotMatch(JSON.stringify(panels.slice(0, 2)), /Count is/);
  assert.equal(panels[2].copy, true);
  assert.match(panels[2].text!, /Count is 97/);
  assert.doesNotMatch(panels[2].text!, /handoff:|receipt|checkout|\.git/);
  assert.ok(ref);
  assert.equal(response, "Review closed.");
  const input = {
    review: ref,
    next: "Test both batches",
    failed: "First batch was incomplete",
  };
  const denied = review(p, 1, input, (panel) =>
    panel.action === "Show tasks" ? 0 : null,
  );
  const panel = denied.panels.at(-1)!;
  assert.equal(panel.action, "Save and replace next step");
  assert.ok(panel.text!.includes("Review reference " + ref));
  assert.match(
    panel.text!,
    /Previous next step · Count is 97\nProposed next step · Test both batches/,
  );
  assert.match(panel.message, /Unverified proposal.*authorized chats/);
  assert.deepEqual(before, p.snapshot());
  assert.equal(denied.response, response);
  const saved = review(p, 1, input);
  assert.equal(saved.response, "Update saved.");
  assert.ok(saved.panels.every((x) => !x.copy));
  assert.match(
    saved.panels.at(-1)!.text!,
    /Count is 97[\s\S]*First batch was incomplete/,
  );
  assert.throws(() => review(p, 1, input), /Review changed/);
  assert.equal(p.snapshot()[0].version, 2);
  const reopened = review(p);
  assert.match(
    reopened.panels.at(-1)!.text!,
    /Failed · First batch was incomplete/,
  );
});

test("wrong task, new choice, changed checkout and wrong versions cannot receive a proposal", (t) => {
  const p = setup(t),
    other = setup(t);
  p.seed();
  other.seed();
  const { review: ref } = review(p);
  const draft = { review: ref, next: "Check rollover" };
  assert.throws(
    () =>
      ask(p.home, p.repo, () => assert.fail(), {
        ...draft,
        review: "DS-" + "a".repeat(24),
      }),
    /Review changed/,
  );
  assert.throws(() => review(other, 1, draft), /Review changed/);
  assert.throws(
    () => review(p, 0, { ...draft, title: "Example" }),
    /Review changed/,
  );
  p.seed("Other");
  const idx = review(p).panels[1].items!.indexOf("Resume · Other");
  assert.throws(() => review(p, idx, draft), /Review changed/);
  for (const extra of [
    { agent: "cursor" },
    { approve: true },
    { task: "old" },
    { receipt: "value" },
    { review: "none" },
  ])
    assert.throws(() => review(p, 1, { ...draft, ...extra }));
  assert.deepEqual(
    p.snapshot().map((row) => row.version),
    [1, 1],
  );
});

test("explicit new work needs a distinct title and a fresh confirmation", (t) => {
  const p = setup(t);
  p.seed();
  const { review: ref, panels } = review(p, 0);
  assert.doesNotMatch(panels[2].text!, /Count is/);
  const input = { review: ref, title: "Calendar view", next: "Check weekends" };
  assert.throws(() => review(p, 0, { ...input, title: "Daily totals" }));
  assert.equal(review(p, 0, input).response, "Update saved.");
  assert.throws(() => review(p, 0, input), /Review changed/);
  assert.equal(p.snapshot().length, 2);
  assert.throws(() => review(p, 7));
  const fresh = review(p, 0);
  assert.throws(
    () =>
      review(
        p,
        0,
        { ...input, review: fresh.review, title: "New work" },
        (panel) => {
          if (panel.action === "Show tasks") return 0;
          assert.equal(panel.action, "Create");
          assert.equal(panel.title, "Review handoff");
          assert.doesNotMatch(
            panel.text! + panel.message,
            /replac|removed|previous next step/i,
          );
          p.seed("Other");
          return 0;
        },
      ),
    /fresh list/,
  );
  assert.equal(p.snapshot().length, 3);
});

test("nothing opens or copies after cancellation", (t) => {
  const p = setup(t);
  p.seed();
  let calls = 0;
  assert.equal(
    ask(p.home, p.repo, () => {
      calls++;
      return null;
    }),
    "Review closed.",
  );
  assert.equal(calls, 1);
  let views = 0;
  ask(p.home, p.repo, (panel) => {
    assert.ok(!panel.copy);
    views++;
    return panel.items ? null : 0;
  });
  assert.equal(views, 2);
  assert.equal(p.snapshot()[0].version, 1);
});

test("a picker cannot collapse duplicates and change the selected index", (t) => {
  const p = setup(t);
  p.seed();
  p.seed("Daily totals");
  p.seed("Another task");
  assert.throws(() => review(p, 2), /Ambiguous list/);
});

test("omitting only a decision names the loss before approval", (t) => {
  const p = setup(t);
  const next = "Check Escape";
  const decision = "Return focus to the opener";
  review(p, 0, {
    review: review(p, 0).review,
    title: "Focus test",
    decision,
    next,
  });
  const before = p.snapshot();
  const input = { review: review(p).review, next };
  const cancelled = review(p, 1, input, (panel) =>
    panel.action === "Show tasks" ? 0 : null,
  );
  const panel = cancelled.panels.at(-1)!;
  assert.equal(panel.action, "Save and remove");
  assert.match(panel.message, /decision/);
  assert.match(panel.text!, /Removed · decision/);
  assert.doesNotMatch(panel.text!, /Previous next step/);
  assert.deepEqual(p.snapshot(), before);
  assert.ok(review(p).panels.at(-1)!.text!.includes(decision));
  assert.equal(review(p, 1, input).response, "Update saved.");
  assert.ok(!review(p).panels.at(-1)!.text!.includes(decision));
});

test("Ask compares filtered actions and warns about simultaneous removals", (t) => {
  const p = setup(t);
  const original = {
    decision: "One writer for the shared design",
    evidence: "Both edits use the same document",
    next: "Test Escape",
    interrupted: true,
  };
  review(p, 0, { review: review(p, 0).review, title: "Design", ...original });
  const ref = review(p).review;
  const cancel = (panel: Panel) => (panel.action === "Show tasks" ? 0 : null);
  for (const next of [
    " Test Escape ",
    "Test  Escape",
    "Continue",
    "Check Escape",
    "Run tests ".repeat(50),
  ]) {
    const result = review(p, 1, { review: ref, ...original, next }, cancel);
    const panel = result.panels.at(-1)!;
    const changed = next.trim() !== original.next;
    assert.equal(panel.action, changed ? "Save and replace next step" : "Save");
    assert.equal(panel.text!.includes("Previous next step"), changed);
    if (changed)
      assert.ok(panel.text!.includes("Proposed next step · " + next.trim()));
    assert.match(
      panel.text!,
      /Previous status · interrupted[\s\S]*Proposed status · interrupted/,
    );
  }
  const both = review(
    p,
    1,
    { review: ref, next: "Check ownership" },
    cancel,
  ).panels.at(-1)!;
  assert.equal(both.action, "Save and remove");
  assert.match(
    both.message,
    /replaces the next step.*decision, evidence.*Cancel/,
  );
  assert.match(
    both.text!,
    /Previous next step · Test Escape\nProposed next step · Check ownership/,
  );
  assert.throws(() => review(p, 1, { review: ref, next: " " }));
  assert.equal(p.snapshot()[0].version, 1);

  const revised = {
    ...original,
    decision: "One writer for the dialog design only",
    evidence: "The accessibility brief lists only the dialog as shared",
  };
  const saved = review(p, 1, { review: ref, ...revised });
  assert.equal(saved.response, "Update saved.");

  const fresh = review(p).panels.at(-1)!.text!;
  const lines = fresh.split("\n");
  assert.ok(lines.includes("Task · Design"));
  assert.ok(lines.includes("Decision · " + revised.decision));
  assert.ok(lines.includes("Evidence · " + revised.evidence));
  assert.ok(!fresh.includes(original.decision));
  assert.ok(!fresh.includes(original.evidence));
});
