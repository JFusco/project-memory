import assert from "node:assert/strict";
import { test } from "node:test";
import { host, lab } from "./learning-peer.ts";
import { example } from "../lessons/fixture.ts";
import { rule, signal } from "../lessons/proof.ts";

// Exercise the shared connection after the client has been verified.
// No live model, client configuration or private store is involved.
for (const agent of ["codex-desktop", "codex", "claude", "grok"]) {
  test(`${agent} can report a fix and recall it on a resumed task without saving again`, (t) => {
    const { opt, open, p } = lab(t);
    opt();
    p.allow(agent);
    const writer = open(agent, host);
    assert.ok(writer.save(writer.fresh().receipt).saved);
    assert.equal(writer.call("report_lesson", example).status, "candidate");
    writer.call("close_memory");
    p.seed("Release report", "Check the latest report", agent);
    const before = p.snapshot();
    const reader = open(agent, host);
    const init = reader.request("initialize", {
      protocolVersion: "2025-11-25",
    });
    assert.ok("instructions" in init && init.instructions);
    assert.match(init.instructions, /list_tasks.*choose_task.*recall_lessons/);
    assert.match(
      init.instructions,
      /Never select or save a task just to unlock lessons/,
    );
    assert.match(init.instructions, /read-only.*autosave.*report_lesson/);
    assert.deepEqual(reader.call("recall_lessons", signal).hints, []);
    const offer = reader.call("list_tasks");
    assert.ok(offer.complete);
    assert.equal(offer.choices.length, 2);
    const selected = offer.choices.find(
      (item: { title: string }) => item.title === "Release report",
    );
    assert.ok(selected);
    const resumed = reader.call("choose_task", { choice: selected.choice });
    assert.equal(resumed.handoff.next, "Check the latest report");
    assert.deepEqual(reader.call("recall_lessons", signal).hints, [rule.hint]);
    assert.deepEqual(p.snapshot(), before);
  });
}
