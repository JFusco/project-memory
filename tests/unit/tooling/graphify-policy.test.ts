import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const rebuild =
  /#\s*graphify-(?:(?:checkout|merge|rewrite)-)?hook-start\b|\bgraphify\s+(?:update|extract|cluster-only|watch)\b/;

test("distinguishes native Graphify blocks from validation hooks", () => {
  for (const marker of ["", "checkout-", "merge-", "rewrite-"]) {
    assert.match("# graphify-" + marker + "hook-start", rebuild);
  }
  assert.doesNotMatch("pnpm run verify:ci", rebuild);
});

test("Git operations leave shared map generation to GitHub", () => {
  const active = execFileSync("git", ["rev-parse", "--git-path", "hooks"], {
    encoding: "utf8",
  }).trim();
  for (const directory of new Set([".husky", active])) {
    for (const event of ["commit", "checkout", "merge", "rewrite"]) {
      const path = join(directory, "post-" + event);
      try {
        assert.doesNotMatch(
          readFileSync(path, "utf8"),
          rebuild,
          path + " contains a Graphify rebuild hook",
        );
      } catch (error) {
        if (!(
          error instanceof Error &&
          "code" in error &&
          error.code === "ENOENT"
        ))
          throw error;
      }
    }
  }
});

test("setup keeps automatic Graphify publication in GitHub", () => {
  const guides = [
    ".agents/skills/graphify/SKILL.md",
    "README.md",
    "wiki/MECHANICS.md",
    "wiki/topics/maintenance-checks.md",
  ];
  for (const path of guides) {
    const guide = readFileSync(path, "utf8").replace(/\s+/g, " ");
    assert.doesNotMatch(
      guide,
      /\bgraphify hook install\b|developer Git events retain native Graphify behavior|native hooks provide local previews/i,
      path,
    );
    if (path.endsWith("SKILL.md"))
      assert.match(guide, /GitHub is the only automatic publisher/, path);
  }
});
