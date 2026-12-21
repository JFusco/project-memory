import { test } from "node:test";
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const load = createRequire(import.meta.url);
const { publish } = load("../../../scripts/graphify/publish-refresh.cjs");
const { branch, title, body } = load(
  "../../../scripts/graphify/refresh-pr.cjs",
);
const head = "a".repeat(40);
const baseRefOid = "b".repeat(40);
const moved = { baseRefOid: "c".repeat(40) };
const refusal =
  "GraphQL: Base branch was modified. Review and try the merge again. (mergePullRequest)";

async function attempt(
  stderr: string,
  after: Record<string, unknown>,
  failure?: RegExp,
) {
  const view = {
    state: "OPEN",
    headRefOid: head,
    headRefName: branch,
    title,
    body,
    isCrossRepository: false,
    baseRefName: "main",
    baseRefOid,
    statusCheckRollup: [
      ["Quality", "quality"],
      ["Commit message lint", "commitlint"],
      ["Wiki integrity", "check"],
    ].map(([workflowName, name]) => ({
      workflowName,
      name,
      status: "COMPLETED",
      conclusion: "SUCCESS",
    })),
  };
  let writes = 0;
  let reads = 0;
  const result = publish({
    git: (cmd: string) => (cmd === "rev-parse" ? head : ""),
    paths: (range: string) =>
      range === "HEAD" ? ["graphify-out/graph.json"] : [],
    wait: () => assert.fail("unexpected retry"),
    gh: (cmd: string, action: string, ...args: string[]) => {
      assert.equal(cmd, "pr");
      if (action === "list") return '[{"number":1,"isCrossRepository":false}]';
      if (action === "view") {
        assert.equal(args[0], "1");
        assert.ok(args.at(-1)?.split(",").includes("baseRefOid"));
        reads++;
        return JSON.stringify(writes ? { ...view, ...after } : view);
      }
      assert.equal(action, "merge");
      assert.deepEqual(args, ["1", "--merge", "--match-head-commit", head]);
      writes++;
      throw Object.assign(new Error("request failed"), {
        stderr: Buffer.from(stderr),
      });
    },
  });
  if (failure) await assert.rejects(result, failure);
  else await result;
  assert.equal(writes, 1);
  assert.equal(reads, 2);
}

test("a verified merge or confirmed rejection on a moving base needs no second write", async () => {
  await attempt("lost reply", { state: "MERGED" });
  await attempt(refusal, moved);
});

test("a base change alone or a refusal alone cannot hide a failed map merge", async () => {
  await attempt("permission denied", moved, /request failed/);
  await attempt(refusal, {}, /request failed/);
  await attempt(refusal, { baseRefOid: null }, /request failed/);
  await attempt(refusal, { ...moved, state: "CLOSED" }, /request failed/);
  await attempt(
    "lost reply",
    { state: "MERGED", headRefOid: "d".repeat(40) },
    /identity mismatch/,
  );
  await attempt(
    refusal,
    { ...moved, baseRefName: "other" },
    /identity mismatch/,
  );
});
