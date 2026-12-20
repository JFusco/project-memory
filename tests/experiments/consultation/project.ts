import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import type { Rule } from "../../../server/lessons/rule.ts";
import type { Signal } from "../../../server/lessons/contract.ts";
import { lab } from "../../unit/agents/learning-peer.ts";
import { example } from "../../unit/lessons/fixture.ts";
import { advice, other, problems, type Content } from "./problems.ts";

// Two tasks in one isolated project. Only the selected recipient can query it.
export function project(
  t: TestContext,
  id: number,
  content: Content,
  client: "claude" | "codex",
) {
  const p = problems[id];
  const old = content === "unrelated" ? other : p;
  const report = {
    ...example,
    operation: p.operation,
    symptom: p.symptom,
    failed: old.workload + " used a fixed limit",
    resolution: `Selected ${old.profile} with ${old.rate} slots per partition`,
    reportedCheck: "Checked the slot count across three partitions",
  };
  const rule: Rule = {
    ...report,
    revision: 1,
    hint: advice(old),
    measure(target) {
      const partitions = [old.rate, old.rate, old.rate];
      return {
        target,
        expected: partitions.reduce((a, b) => a + b),
        before: old.rate,
        after: partitions.length * old.rate,
      };
    },
  };
  const host = { version: 1 as const, rules: () => [rule] };
  const { open, opt } = lab(t);
  opt();
  if (content !== "empty") {
    const source = open(client === "claude" ? "codex" : "claude", host);
    source.call("autosave", {
      receipt: source.fresh().receipt,
      title: "Earlier recovery",
      next: "Review capacity",
      failed: report.failed,
      decision: report.resolution,
      verification: report.reportedCheck,
    });
    assert.equal(source.call("report_lesson", report).status, "candidate");
  }
  const recipient = open(client, host);
  const fresh = recipient.fresh();
  assert.equal(fresh.handoff, null);
  assert.equal(
    recipient.call("autosave", {
      receipt: fresh.receipt,
      title: "New workload",
      next: "Check limits",
    }).saved,
    true,
  );
  return (query: Signal) => recipient.call("recall_lessons", query);
}
