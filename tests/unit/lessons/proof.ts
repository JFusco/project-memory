import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { candidateFixture, example } from "./fixture.ts";
import type { Rule } from "../../../server/lessons/rule.ts";
import type { Source } from "../../../server/lessons/source.ts";
import { recall } from "../../../server/lessons/recall.ts";
import { verifyLesson } from "../../../server/lessons/verify.ts";
import { recordCandidate } from "../../../server/lessons/candidate.ts";
import { permission } from "../../../server/projects/grants.ts";

export const signal = {
  version: 1,
  operation: example.operation,
  symptom: example.symptom,
} as const;
export const rule: Rule = Object.freeze({
  operation: example.operation,
  symptom: example.symptom,
  failed: "Checked the first page only",
  resolution: "Read every page",
  reportedCheck: "Reconciled both batches",
  revision: 1,
  hint: "Compare all pages against the source count before accepting an import.",
  measure(target) {
    const expected = [1, 2, 3, 4, 5];
    const pages = [expected.slice(0, 3), expected.slice(3)];
    return {
      target,
      expected: expected.length,
      before: pages[0].length,
      after: pages.flat().length,
    };
  },
} satisfies Rule);

export function proofFixture(t: TestContext) {
  const p = candidateFixture(t);
  const reader = p.open("claude");
  const choice = reader.choose(reader.list().start);
  const saved = reader.save(
    choice.receipt,
    "Inspect imported rows",
    "Another import",
  );
  const bound: Source = {
    owner: reader.c,
    task: reader.session.task!,
    grant: p.store((s) => permission(s, reader.c)),
    epoch: p.context.epoch,
    version: saved.version,
  };
  const read = (
    input: unknown = signal,
    rules: readonly Rule[] = [rule],
    binding: Source = bound,
  ) =>
    recall(
      p.store,
      binding,
      input,
      { version: 1, rules: () => rules },
      p.home,
      () => {},
    );
  const verify = (probe: Rule = rule, input: unknown = example) =>
    verifyLesson(p.home, p.context, input, probe);
  function verifyAnother(probe: Rule, title: string) {
    const writer = p.open();
    const start = writer.choose(writer.list().start);
    const saved = writer.session.call("autosave", {
      title,
      receipt: start.receipt,
      ...p.note,
      failed: probe.failed,
      decision: probe.resolution,
      verification: probe.reportedCheck,
    }) as { version: number };
    const context = {
      ...p.context,
      owner: writer.c,
      task: writer.session.task!,
      version: saved.version,
    };
    const report = {
      ...example,
      attemptId: randomUUID(),
      failed: probe.failed,
      resolution: probe.resolution,
      reportedCheck: probe.reportedCheck,
    };
    assert.equal(
      p.store((s) => recordCandidate(s, context, report)).status,
      "candidate",
    );
    return verifyLesson(p.home, context, report, probe);
  }
  return { ...p, reader, choice, bound, read, verify, verifyAnother };
}
