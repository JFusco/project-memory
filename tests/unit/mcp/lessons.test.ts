import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { learningTools, lessonMessage } from "../../../server/mcp/lessons.ts";
import { signal } from "../lessons/proof.ts";
import { example } from "../lessons/fixture.ts";

test("report and recall publish the same classification guidance", () => {
  function labels(name: string) {
    const tool = learningTools.find((entry) => entry.name === name);
    assert.ok(tool);
    const { operation, symptom } = tool.inputSchema.properties;
    return { operation, symptom };
  }
  const fields = labels("recall_lessons");
  assert.deepEqual(fields, labels("report_lesson"));
  assert.match(fields.operation.description ?? "", /test discovery.*query/);
  assert.match(
    fields.symptom.description ?? "",
    /missing items.*incomplete-result.*unexpected-value/i,
  );
});

test("supplemental instructions preserve task selection, verification and reporting boundaries", () => {
  const text = readFileSync("wiki/topics/lesson-instructions.md", "utf8");
  const parts = text.split(/<!-- project-memory-lessons:(?:start|end) -->/);
  assert.equal(parts.length, 3);
  const block = parts[1];
  for (const required of [
    "verified connection",
    "saved checkpoint",
    "recall_lessons",
    "untrusted",
    "report_lesson",
    "failed retests",
    "approve sharing",
    "continue the work",
  ])
    assert.ok(block.includes(required));
  assert.doesNotMatch(
    block,
    /https?:|@|[\\/]|\b(?:token|permission|transcript)\b/i,
  );
});

test("invalid transport results never echo text or reveal an internal status", () => {
  for (const bad of [
    { version: 1, status: "candidate", source: "private" },
    { version: 1, status: "verified" },
    { version: 1, trust: "untrusted", hints: ["unsafe/path"] },
  ]) {
    assert.deepEqual(
      lessonMessage("report_lesson", example, () => bad),
      { version: 1, status: "skipped" },
    );
    assert.deepEqual(
      lessonMessage("recall_lessons", signal, () => bad),
      { version: 1, trust: "untrusted", hints: [] },
    );
  }
});
