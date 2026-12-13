import { test } from "node:test";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const load = createRequire(import.meta.url);
const { mergeCheckState } = load(
  "../../../scripts/graphify/refresh-checks.cjs",
);
const { isMapInput } = load("../../../scripts/graphify/map-files.cjs");
test("an unfinished rerun blocks merge in any order", () => {
  const rows = [
    ["Quality", "quality"],
    ["Commit message lint", "commitlint"],
    ["Wiki integrity", "check"],
  ].map(([workflowName, name]) => ({
    workflowName,
    name,
    status: "COMPLETED",
    conclusion: "SUCCESS",
    startedAt: "2026-01-01",
  }));
  const pending = {
    workflowName: "Quality",
    name: "quality",
    status: "QUEUED",
  };
  assert.equal(mergeCheckState(rows), "passed");
  assert.equal(mergeCheckState([...rows, pending]), "pending");
  assert.equal(mergeCheckState([pending, ...rows]), "pending");
  assert.equal(
    mergeCheckState([
      ...rows,
      { ...rows[0], startedAt: "2026-01-02", conclusion: "FAILURE" },
    ]),
    "failed",
  );
});
test("map ignores fixtures, tests, vendor and generated files", () => {
  for (const p of [
    "server/store/fixtures/sample.ts",
    "scripts/graphify/sample.spec.cjs",
    "server/generated/schema.ts",
    "scripts/wiki/run.cjs",
  ])
    assert.equal(isMapInput(p), false);
  for (const p of [
    "server/store/open.ts",
    "scripts/architecture.mjs",
    ".gitignore",
    ".graphifyignore",
  ])
    assert.equal(isMapInput(p), true);
});
test("map PR identity and scope must both match", () => {
  const {
    isRefreshPR,
    branch: ref,
    title,
    body,
  } = load("../../../scripts/graphify/refresh-pr.cjs");
  const repository = { full_name: "owner/demo" };
  const pull = {
    title,
    body,
    user: { id: 486049, login: "JFusco" },
    base: { ref: "main", sha: "a".repeat(40) },
    head: { ref, repo: repository, sha: "b".repeat(40) },
  };
  const check = (paths: string[]) =>
    isRefreshPR({ repository, pull_request: pull }, () => paths);
  const map = ["graphify-out/graph.json"];
  assert.equal(check(map), true);
  assert.equal(check([]), false);
  assert.equal(check([...map, "server/cli.ts"]), false);
  pull.head.ref = "other";
  assert.equal(check(map), false);
});
