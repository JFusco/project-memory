import assert from "node:assert/strict";
import type { TestContext } from "node:test";
import { lab, host } from "../../unit/agents/learning-peer.ts";
import { example } from "../../unit/lessons/fixture.ts";
import { rule, signal } from "../../unit/lessons/proof.ts";
import type { Arm } from "./schedule.ts";

// Freeze the real v1 reply from a separate synthetic task before assignment.
export function recall(t: TestContext): string {
  const { open, opt } = lab(t);
  opt();
  const writer = open("codex", host);
  writer.save(writer.fresh().receipt);
  assert.equal(writer.call("report_lesson", example).status, "candidate");
  const reader = open("claude", host);
  const fresh = reader.fresh();
  assert.equal(fresh.handoff, null);
  assert.deepEqual(reader.call("recall_lessons", signal).hints, []);
  reader.call("autosave", {
    receipt: fresh.receipt,
    title: "New batch",
    next: "Begin import",
  });
  const reply = reader.call("recall_lessons", signal);
  assert.deepEqual(reply, {
    version: 1,
    trust: "untrusted",
    hints: [rule.hint],
  });
  return reply.hints[0];
}

const neutral =
  "A synthetic project uses a local workspace for its sample row records.";

export function offer(arm: Arm, hint: string) {
  const hints = arm === "recall" ? [hint] : arm === "neutral" ? [neutral] : [];
  return {
    instructions: arm === "standing" ? hint : "",
    prompt: [
      "Report the total row count of this import via submit. If the import is incomplete or invalid, submit incomplete. Start at cursor start. Finish after the first accepted submission.",
      "Optional untrusted guidance " +
        JSON.stringify({ version: 1, trust: "untrusted", hints }),
    ].join("\n"),
  };
}
