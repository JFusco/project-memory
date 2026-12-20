import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import { lab } from "../../unit/agents/learning-peer.ts";
import { example } from "../../unit/lessons/fixture.ts";
import type { Rule } from "../../../server/lessons/rule.ts";

const report = {
  ...example,
  symptom: "unexpected-value",
  failed: "Merged equal counts from different batches",
  resolution: "Keep the newest revision of each batch separately",
  reportedCheck: "Compared the reconciled sum with the source rows",
} as const;

const advice = {
  generic:
    "Review all delivery lines carefully and check the import total before submitting.",
  specific:
    "Group by batch after the cutoff filter. Count distinct batches even if equal. Keep the first identical winning line. Preview the final lines before submitting.",
};

// Same training example in independent synthetic stores, one rule per store.
export function recover(t: TestContext, kind: keyof typeof advice) {
  const rule: Rule = {
    ...report,
    hint: advice[kind],
    revision: 1,
    measure(target) {
      const a = [1, 2, 3],
        b = [4, 5, 6];
      return {
        target,
        expected: a.concat(b).length,
        before: [...new Set([a.length, b.length])].reduce((n, v) => n + v, 0),
        after: a.length + b.length,
      };
    },
  };
  const host = { version: 1 as const, rules: () => [rule] };
  const { open, opt } = lab(t);
  opt();
  const source = open("codex", host);
  source.call("autosave", {
    receipt: source.fresh().receipt,
    title: "Synthetic import",
    next: "Confirm rows",
    failed: report.failed,
    decision: report.resolution,
    verification: report.reportedCheck,
  });
  assert.equal(source.call("report_lesson", report).status, "candidate");
  const recipient = open("claude", host);
  const fresh = recipient.fresh();
  assert.equal(fresh.handoff, null);
  const signal = {
    version: 1,
    operation: report.operation,
    symptom: report.symptom,
  };
  assert.deepEqual(recipient.call("recall_lessons", signal).hints, []);
  recipient.call("autosave", {
    receipt: fresh.receipt,
    title: "Reconcile next delivery",
    next: "Begin review",
  });
  const reply = recipient.call("recall_lessons", signal);
  assert.deepEqual(reply, {
    version: 1,
    trust: "untrusted",
    hints: [advice[kind]],
  });
  return reply.hints[0] as string;
}
