import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

const load = createRequire(import.meta.url);
const { hasCanonicalWikiBody } = load(
  "../../../scripts/validate_wiki_pr_body.cjs",
);

test("canonical wiki body exception accepts authored Markdown only", () => {
  const repository = { full_name: "owner/demo" };
  const pull = {
    title: "docs(wiki): reconcile PR #42",
    body: "Automated, reviewable wiki reconciliation for merged PR #42.",
    user: { id: 486049, login: "JFusco" },
    base: { ref: "main", sha: "a".repeat(40) },
    head: {
      ref: "bot/wiki-sync/42",
      repo: repository,
      sha: "b".repeat(40),
    },
  };
  const check = (paths: string[]) =>
    hasCanonicalWikiBody({ repository, pull_request: pull }, () => paths);
  const authored = ["wiki/INDEX.md", "wiki/topics/architecture.md"];
  assert.equal(check(authored), true);
  assert.equal(check([]), false);
  for (const retiredOrNonWikiPath of [
    "scripts/wiki/graph/data/graph.json",
    "wiki/connections.md",
    "wiki/.obsidian/workspace.json",
    "docs/architecture.md",
    "wiki/../README.md",
  ]) {
    assert.equal(check([retiredOrNonWikiPath]), false);
    assert.equal(check([...authored, retiredOrNonWikiPath]), false);
  }
  pull.title = "docs(wiki): reconcile missed merges";
  pull.body =
    "Automated, reviewable batch wiki reconciliation. Processed 2 merged PRs: 1 changed, 1 unchanged, 0 errors.";
  pull.head.ref = "bot/wiki-maintenance";
  assert.equal(check(authored), true);
  assert.equal(check([...authored, "wiki/connections.md"]), false);
});
