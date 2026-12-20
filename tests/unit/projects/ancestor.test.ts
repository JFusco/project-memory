import assert from "node:assert/strict";
import { test } from "node:test";
import { fixture } from "../../fixture.ts";
import { ancestor } from "../../../server/projects/ancestor.ts";
import { identity } from "../../../server/projects/identity.ts";

test("only an available full ancestor qualifies, even with local replacements", (t) => {
  const { repo, git } = fixture(t);
  const commit = (label: string) => {
    git("-C", "demo", "commit", "-qm", label, "--allow-empty");
    return identity(repo.root);
  };
  const first = commit("Source");
  const next = commit("Later");
  assert.ok(ancestor(next, first.revision));
  assert.ok(ancestor(next, repo.revision));
  for (const ref of [
    "HEAD^",
    "--help",
    first.revision.slice(0, 8),
    "a".repeat(40),
    next.revision,
  ])
    assert.equal(ancestor(next, ref), false);
  assert.equal(ancestor(first, next.revision), false);
  git("-C", "demo", "switch", "--detach", "-q", repo.revision);
  const sibling = commit("Other branch");
  assert.equal(ancestor(sibling, first.revision), false);
  git("-C", "demo", "replace", "--graft", sibling.revision, first.revision);
  git(
    "-C",
    "demo",
    "merge-base",
    "--is-ancestor",
    first.revision,
    sibling.revision,
  );
  assert.equal(ancestor(sibling, first.revision), false);
});
