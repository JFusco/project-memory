import assert from "node:assert/strict";
import { test } from "node:test";
import { setup } from "../../sessions/chat.ts";
import { ask, type Panel } from "../../../../server/agents/ask/review.ts";

test("a private draft survives disconnect, previews locally and needs explicit approval", (t) => {
  const p = setup(t);
  p.seed();
  const before = p.snapshot();
  const chat = p.open();
  const task = chat.choose(chat.list().choices[0].choice);
  const update = chat.save(task.receipt, "Reconcile the second batch");
  chat.save(update.receipt, "Reconcile the second batch");
  chat.close();
  assert.deepEqual(p.snapshot(), before);
  const fresh = p.open("claude");
  assert.equal(
    fresh.choose(fresh.list().choices[0].choice).handoff?.next,
    "Count is 97",
  );
  const panels: Panel[] = [];
  function review(approve: boolean) {
    return ask(p.home, p.repo, (panel) => {
      panels.push(panel);
      if (panel.action === "Show tasks") return 0;
      if (panel.title === "Choose one task") {
        assert.deepEqual(panel.items, [
          "Start new",
          "Resume · Daily totals",
          "Drafts (1) · Daily totals",
        ]);
        return 2;
      }
      if (panel.items) return 0;
      return approve ? 0 : null;
    });
  }
  assert.equal(review(false), "Review closed.");
  assert.deepEqual(p.snapshot(), before);
  assert.match(
    panels.at(-1)!.text!,
    /Count is 97[\s\S]*Reconcile the second batch/,
  );
  assert.ok(panels.every((panel) => !panel.copy));
  assert.equal(review(true), "Update saved.");
  const next = p.open();
  assert.equal(
    next.choose(next.list().choices[0].choice).handoff?.next,
    "Reconcile the second batch",
  );
  assert.equal(p.snapshot()[0].version, 2);
});

test("competing proposals stay separate and a stale draft can only be dismissed", (t) => {
  const p = setup(t);
  p.seed();
  for (const agent of ["claude", "codex"]) {
    const c = p.open(agent);
    c.save(
      c.choose(c.list().choices[0].choice).receipt,
      "Check the " + agent + " result",
    );
  }
  const choose = (discard = false) => {
    const panels: Panel[] = [];
    const result = ask(p.home, p.repo, (panel) => {
      panels.push(panel);
      if (panel.title === "Choose one task") return 2;
      if (panel.items) return discard ? 1 : 0;
      return 0;
    });
    return { result, panels };
  };
  const first = choose();
  assert.equal(first.result, "Update saved.");
  assert.match(first.panels.at(-1)!.text!, /Check the codex result/);
  const after = p.snapshot();
  const stale = choose();
  assert.equal(stale.result, "Review closed.");
  assert.match(stale.panels.at(-1)!.message, /inspection only/);
  assert.match(stale.panels.at(-1)!.text!, /Check the claude result/);
  assert.equal(choose(true).result, "Draft dismissed.");
  assert.deepEqual(p.snapshot(), after);
});

test("withdrawal or an intervening approval cancels the exact proposal", (t) => {
  for (const change of ["withdraw", "approval", "edited"]) {
    const p = setup(t);
    p.seed();
    const c = p.open();
    c.save(c.choose(c.list().choices[0].choice).receipt, "My proposed action");
    assert.throws(() =>
      ask(p.home, p.repo, (panel) => {
        if (panel.title === "Choose one task") return 2;
        if (panel.action === "Save and replace next step") {
          if (change === "withdraw") p.allow("codex", false);
          if (change === "approval") p.approve("Other reviewed action");
          if (change === "edited")
            p.store((s) =>
              s.db
                .prepare("UPDATE handoff_drafts SET note=?")
                .run(JSON.stringify({ next: "Unseen" })),
            );
        }
        return 0;
      }),
    );
    assert.equal(p.snapshot()[0].version, change === "approval" ? 2 : 1);
  }
});
