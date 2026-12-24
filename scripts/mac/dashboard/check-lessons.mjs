// Invoked by the Mac build using the shipped Node and the signed engine
// as the working directory. No compiler or test dependencies at runtime.
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const api = await import(pathToFileURL(resolve("server/lessons/validate.ts")));
const signal = {
  version: 1,
  operation: "export",
  symptom: "incomplete-result",
};
const row = {
  ...signal,
  trigger: "failure_resolved",
  attemptId: "12345678-1234-4234-8234-123456789abc",
  failed: "Skipped a row",
  resolution: "Read the last page",
  reportedCheck: "Compared row counts",
};
const draft = {
  ...signal,
  problem: "🍏".repeat(240),
  fix: row.resolution,
  check: row.reportedCheck,
};
const receipt = { version: 1, status: "candidate" };
const guidance = {
  version: 1,
  trust: "untrusted",
  hints: ["Read the next page"],
};
for (const [name, value] of Object.entries({
  signal,
  observation: row,
  draftProposal: draft,
  receipt,
  guidance,
})) {
  assert.deepEqual(api[name](value), value);
  assert.notDeepEqual(api[name]({ ...value, version: "1" }), value);
  assert.notDeepEqual(api[name]({ ...value, extra: true }), value);
}
assert.equal(
  api.draftProposal({ ...draft, problem: draft.problem + "a" }),
  null,
);
assert.equal(api.observation({ ...row, failed: "/private/file" }), null);
assert.deepEqual(
  api.guidance({ ...guidance, hints: ["same", "same"] }).hints,
  [],
);
