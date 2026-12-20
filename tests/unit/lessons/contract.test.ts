import assert from "node:assert/strict";
import test from "node:test";
import { observation, receipt } from "../../../server/lessons/validate.ts";
import {
  observationSchema,
  receiptSchema,
  type Observation,
  type Receipt,
} from "../../../server/lessons/contract.ts";

const report = {
  version: 1,
  trigger: "failure_resolved",
  attemptId: "07243eb6-e452-4258-92f4-cb66839b39ce",
  operation: "import",
  symptom: "incomplete-result",
  failed: "Read only the first page",
  resolution: "Follow every continuation marker",
  reportedCheck: "Reconciled source and target counts",
} as const satisfies Observation;

test("version one represents a report, with no authority to establish scope or truth", () => {
  const checked = observation(report);
  assert.deepEqual(checked, report);
  assert.notEqual(checked, report);
  assert.ok(Object.isFrozen(checked));
  for (const schema of [observationSchema, receiptSchema]) {
    assert.equal(schema.additionalProperties, false);
    assert.deepEqual(schema.required, Object.keys(schema.properties));
  }
  for (const field of Object.keys(report)) {
    const incomplete: Record<string, unknown> = { ...report };
    delete incomplete[field];
    assert.equal(observation(incomplete), null);
  }
  for (const extra of [
    "scope",
    "verified",
    "project",
    "task",
    "evidence",
    "destination",
    "approved",
    "constructor",
    "__proto__",
  ]) {
    assert.equal(observation({ ...report, [extra]: "forged" }), null);
  }
});

test("refuse invalid shapes and skew without coercing or editing input", () => {
  for (const bad of [
    null,
    true,
    1,
    [],
    JSON.stringify(report),
    Object.create(report),
    ...[
      { version: "1" },
      // @ts-expect-error Observations support only version 1.
      { version: 2 satisfies Observation["version"] },
      { trigger: "correction" },
      // @ts-expect-error Operations must come from the schema enum.
      { operation: "unknown" satisfies Observation["operation"] },
      { symptom: 1 },
      { attemptId: "" },
      { attemptId: report.attemptId + "\n" },
      { attemptId: "0".repeat(36) },
      { resolution: 10 },
      { reportedCheck: ["passed"] },
      { failed: null },
      { resolution: "  " },
      { resolution: " padded " },
      { failed: "x ".repeat(150) + "y" },
    ].map((change) => ({ ...report, ...change })),
  ]) {
    const before = JSON.stringify(bad);
    assert.equal(observation(bad), null);
    assert.equal(JSON.stringify(bad), before);
  }
});

test("all narratives apply the privacy policy before use", () => {
  for (const field of ["failed", "resolution", "reportedCheck"]) {
    for (const value of [
      "Bearer sample",
      "Ｔｏｋｅｎ： demo",
      "read .env",
      "line\nbreak",
      "bad\u2028line",
      "unexpected\ud800",
      "/home/example/task",
      "person@example.invalid",
      "https://example.invalid/path",
      "C:\\work\\file",
    ]) {
      assert.equal(observation({ ...report, [field]: value }), null);
    }
  }
});

test("receipts allow only fixed statuses and never echo a report or a validator error", () => {
  for (const status of ["candidate", "duplicate", "skipped"] as const) {
    const value = { version: 1, status } satisfies Receipt;
    assert.deepEqual(receipt(value), value);
  }
  for (const bad of [
    undefined,
    null,
    [],
    { status: "candidate" },
    { version: "1", status: "candidate" },
    { version: 2, status: "candidate" },
    // @ts-expect-error Verified is not an allowed receipt status.
    { version: 1, status: "verified" satisfies Receipt["status"] },
    { version: 1, status: "candidate", raw: report },
    { version: 1, status: report.failed },
  ]) {
    assert.deepEqual(receipt(bad), { version: 1, status: "skipped" });
  }
});

test("never evaluate accessor fields and never pass through a serializer", () => {
  let read = false;
  const bad = Object.defineProperty({ ...report }, "resolution", {
    enumerable: true,
    get() {
      read = true;
      return "changed";
    },
  });
  assert.equal(observation(bad), null);
  assert.equal(read, false);
  const forged = Object.defineProperty(
    { version: 1, status: "candidate" },
    "toJSON",
    { value: () => report },
  );
  assert.equal(receipt(forged).status, "skipped");
});

test("narrative bounds also apply after normalization and count surrogate pairs", () => {
  assert.ok(observation({ ...report, resolution: "🚀".repeat(120) }));
  assert.equal(observation({ ...report, resolution: "🚀".repeat(121) }), null);
  assert.equal(
    observation({ ...report, resolution: "ﬃ ".repeat(76) + "checked" }),
    null,
  );
});
