"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const { mergeGh } = require("./merge-reads.cjs");
const env = { GH_TOKEN: "bot", WIKI_READ_TOKEN: "repository" };

test("sweeps use the repository token and recover after two temporary failures", () => {
  const pauses = [];
  const gh = mergeGh({ env, random: () => 0.5, pause: ms => pauses.push(ms), execute(args, child) {
    assert.equal(child.GH_TOKEN, "repository");
    assert.equal(child.WIKI_READ_TOKEN, undefined);
    if (pauses.length < 2) throw new Error("gh: HTTP 503");
    return "ok";
  } });
  assert.equal(gh("api", "--paginate", "--slurp", "repos/org/project/pulls"), "ok");
  assert.deepEqual(pauses, [1500, 2500]);
});

test("writes, identity and quota failures are never retried, and bad gateways stop after three reads", () => {
  for (const [args, message, token, count] of [
    [["api", "user"], "HTTP 503", "bot", 1],
    [["api", "repos/a/b/dispatches", "--method", "POST"], "HTTP 503", "bot", 1],
    [["api", "repos/a/b/comments/1", "--method", "PATCH"], "HTTP 503", "bot", 1],
    [["pr", "merge", "1"], "HTTP 503", "bot", 1],
    [["api", "repos/a/b"], "HTTP 403", "repository", 1],
    [["api", "repos/a/b"], "HTTP 429", "repository", 1],
    [["api", "repos/a/b"], "HTTP 503 Retry-After: 30", "repository", 1],
    [["api", "repos/a/b", "--jq", ".default_branch"], "HTTP 502", "repository", 3],
  ]) {
    let calls = 0;
    const gh = mergeGh({ env, pause() {}, execute(_args, child) {
      calls++;
      assert.equal(child.GH_TOKEN, token);
      throw new Error(message);
    } });
    assert.throws(() => gh(...args), error => error.message === message);
    assert.equal(calls, count);
  }
});

const { mergeWikiSync, failed } = require("../merge-wiki-sync.cjs");

for (const [when, result] of [["first", "checks failed"], ["final", "checks failed"], ["waiting", "not ready at merge"]]) {
  test("a later wiki PR merges despite a sibling check state of " + when, async () => {
    const repository = "example/project";
    const bot = { login: "github-actions[bot]", id: 41898282 };
    const pulls = [11, 12].map(number => ({
      number, state: "open", draft: false, user: { id: 5 }, base: { ref: "main" },
      head: { ref: "bot/wiki-sync/" + (number - 10), sha: "head" + number, repo: { full_name: repository } },
      title: "docs(wiki): reconcile PR #" + (number - 10),
      body: "Automated, reviewable wiki reconciliation for merged PR #" + (number - 10) + ".",
    }));
    let firstReads = 0;
    const merges = [], messages = [];
    function gh(...args) {
      const [tool, command, id] = args;
      if (tool === "pr" && command === "merge") return merges.push([id, args.at(-1)]);
      if (tool === "pr" && command === "view") {
        const pull = pulls.find(p => String(p.number) === id);
        const changed = id === "11" && ++firstReads === (when === "first" ? 2 : 3);
        return JSON.stringify({ state: "OPEN", isDraft: false, isCrossRepository: false,
          headRefName: pull.head.ref, headRefOid: pull.head.sha, baseRefName: "main", baseRefOid: "base",
          changedFiles: 1, title: pull.title, body: pull.body, mergeable: "MERGEABLE",
          statusCheckRollup: [{ workflowName: "Wiki integrity", name: "check", status: "COMPLETED", conclusion: "SUCCESS" },
            { workflowName: "Quality", name: "quality", status: changed && when === "waiting" ? "QUEUED" : "COMPLETED",
              conclusion: changed ? "FAILURE" : "SUCCESS" }] });
      }
      assert.equal(tool, "api");
      const path = args.at(-1);
      if (path === ".default_branch") return "main";
      if (path === ".object.sha") return "base";
      if (path === "user") return JSON.stringify({ id: 5 });
      if (path.includes("/pulls?")) return JSON.stringify([pulls]);
      if (path.includes("/files?")) return JSON.stringify([[{ filename: "wiki/journal/page.md" }]]);
      if (path.includes("/commits?")) return JSON.stringify([[{ author: bot, committer: bot, sha: "head" + path.split("/").at(-2) }]]);
      if (path.includes("/actions/runs?")) return JSON.stringify({ total_count: 0, workflow_runs: [] });
      if (/\/pulls\/[12]$/.test(path)) return JSON.stringify({ merged_at: "today", base: { ref: "main" }, head: { ref: "feature" } });
      assert.fail(path);
    }
    const results = await mergeWikiSync({ repository, checks: "Quality,Wiki integrity", gh, log: line => messages.push(line) });
    assert.deepEqual(results.map(r => r.outcome), [result, "merged"]);
    assert.deepEqual(merges, [["12", "head12"]]);
    assert.equal(failed(results), when !== "waiting");
    assert.equal(messages.some(m => m.startsWith("::error::") && m.includes("#11") && m.includes("head11")), when !== "waiting");
  });
}
