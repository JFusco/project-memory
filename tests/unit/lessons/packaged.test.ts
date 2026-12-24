import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import * as source from "../../../server/lessons/validate.ts";

const signal = {
  version: 1,
  operation: "import",
  symptom: "incomplete-result",
};
const draft = {
  ...signal,
  problem: "Skipped rows",
  fix: "Read the final page",
  check: "Counted all rows",
};
const observed = {
  ...signal,
  trigger: "failure_resolved",
  attemptId: "12345678-1234-4234-8234-123456789abc",
  failed: draft.problem,
  resolution: draft.fix,
  reportedCheck: draft.check,
};
const hints = { version: 1, trust: "untrusted", hints: ["Read the next page"] };
const generated = () =>
  execFileSync(process.execPath, ["scripts/mac/dashboard/compile-lessons.mjs"]);

// Build an isolated module tree without a compiler or repository dependencies.
test("signed bundle inputs use the same five checks without loading Ajv", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "pm-package-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const server = join(root, "server");
  mkdirSync(server);
  const here = join(server, "lessons");
  mkdirSync(here);
  mkdirSync(join(server, "privacy"));
  writeFileSync(join(root, "package.json"), '{"type":"module"}');
  for (const file of [
    "lessons/validate.ts",
    "lessons/contract.ts",
    "privacy/filter.ts",
    "privacy/lesson.ts",
  ]) {
    copyFileSync(join("server", file), join(server, file));
  }
  writeFileSync(join(here, "checks.cjs"), generated());
  copyFileSync(
    "scripts/mac/dashboard/packaged-lessons.mjs",
    join(here, "compile.ts"),
  );
  const url = (file: string) => pathToFileURL(join(here, file)).href;
  const bundled: typeof source = await import(url("validate.ts"));
  assert.throws(() => bundled.draftProposal(draft), {
    code: "MODULE_NOT_FOUND",
    message: /ucs2length\.cjs/,
  });
  const require = createRequire(import.meta.url);
  copyFileSync(
    require.resolve("ajv/dist/runtime/ucs2length.js"),
    join(here, "ucs2length.cjs"),
  );
  const contracts = await import(url("contract.ts"));
  execFileSync(
    process.execPath,
    [join(process.cwd(), "scripts/mac/dashboard/check-lessons.mjs")],
    { cwd: root, env: {} },
  );
  const { operation, symptom } = contracts.draftSchema.properties;
  for (const op of operation.enum)
    for (const symptomValue of symptom.enum) {
      const row = { ...draft, operation: op, symptom: symptomValue };
      assert.deepEqual(bundled.draftProposal(row), row);
      assert.deepEqual(bundled.draftProposal(row), source.draftProposal(row));
    }
  contracts.draftSchema.properties.operation.enum.push("untrusted-operation");
  const receipt = { version: 1, status: "candidate" };
  for (const [name, valid] of [
    ["observation", observed],
    ["receipt", receipt],
    ["guidance", hints],
    ["signal", signal],
    ["draftProposal", draft],
  ] as const) {
    assert.deepEqual(bundled[name](valid), valid);
    for (const invalid of [
      { ...valid, version: "1" },
      { ...valid, extra: 1 },
      Object.create(valid),
      null,
      {},
    ]) {
      assert.deepEqual(bundled[name](invalid), source[name](invalid));
      assert.notDeepEqual(bundled[name](invalid), valid);
    }
  }
  assert.equal(
    bundled.draftProposal({ ...draft, operation: "untrusted-operation" }),
    null,
  );
  assert.equal(
    bundled.observation({ ...observed, failed: "/private/path" }),
    null,
  );
  assert.equal(bundled.observation({ ...observed, attemptId: "bad" }), null);
  assert.deepEqual(
    bundled.guidance({ ...hints, hints: ["duplicate", "duplicate"] }).hints,
    [],
  );
  for (const n of [0, 1, 240, 241]) {
    const row = { ...draft, problem: "🟢".repeat(n) };
    assert.deepEqual(
      bundled.draftProposal(row),
      n > 0 && n <= 240 ? row : null,
    );
  }
});
