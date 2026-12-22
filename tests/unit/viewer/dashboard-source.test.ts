import assert from "node:assert/strict";
import { test } from "node:test";
import { join } from "node:path";
import { symlinkSync, renameSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fixture } from "../../fixture.ts";
import { dashboard } from "../../../server/viewer/dashboard.ts";
import { configure } from "../../../server/projects/configure.ts";
import { identity } from "../../../server/projects/identity.ts";
import { access } from "../../../server/store/access.ts";
import { setLearning } from "../../../server/projects/learning.ts";

test("only private reports display the selected worktree prefix for same-name checkouts", (t) => {
  const { repo, home, root, git } = fixture(t);
  access(home, repo.project, (s) => setLearning(s, repo.project, true));
  const other = join(root, "sibling", "demo");
  git("-C", repo.root, "worktree", "add", "--detach", other);
  const sibling = identity(other);
  assert.equal(repo.name, sibling.name);
  assert.notEqual(repo.tree, sibling.tree);
  for (const here of [repo, sibling]) {
    const input = { checkout: here.root, source: home };
    const data = dashboard({ ...input, action: "lessons" }).data!;
    assert.equal(data.treeLabel, here.tree.slice(0, 12));
    assert.equal(JSON.stringify(data).includes(here.tree), false);
    assert.equal(
      Object.hasOwn(
        dashboard({ ...input, action: "catalog" }).data!,
        "treeLabel",
      ),
      false,
    );
  }
});

test("two homes can share a checkout without sharing a detail reference", (t) => {
  const { repo, home, root, git, init } = fixture(t);
  const source = join(root, "other");
  configure(source, repo);
  const input = { action: "catalog", checkout: repo.root };
  const from = (dir: string) => dashboard({ ...input, source: dir }).data!;
  const a = from(home),
    b = from(source);
  assert.equal(a.checkoutId, b.checkoutId);
  assert.equal(a.revisionId, b.revisionId);
  assert.notEqual(a.stamp, b.stamp);
  assert.equal(
    dashboard({ ...input, source, stamp: a.stamp }).state,
    "checkout-changed",
  );
  git("-C", repo.root, "commit", "--allow-empty", "-qm", "new");
  const newer = from(source);
  assert.equal(newer.checkoutId, a.checkoutId);
  assert.notEqual(newer.revisionId, a.revisionId);
  assert.equal(
    dashboard({
      ...input,
      source,
      checkoutId: a.checkoutId,
      revisionId: a.revisionId,
    }).state,
    "checkout-changed",
  );
  renameSync(repo.root, join(root, "moved"));
  const replacement = init("demo");
  configure(source, replacement);
  assert.notEqual(from(source).checkoutId, a.checkoutId);
});

test("the default activity location cannot act as a saved-task source even through an alias", (t) => {
  const { repo, root } = fixture(t);
  const parent = join(root, "Library", "Application Support");
  mkdirSync(parent, { recursive: true });
  const source = join(parent, "Project Memory");
  configure(source, repo);
  access(source, repo.project, (s) => setLearning(s, repo.project, true));
  const alias = join(root, "alias");
  symlinkSync(parent, alias);
  const read = (action: string, dir: string, home = root) => {
    const result = spawnSync(
      process.execPath,
      ["--disable-warning=ExperimentalWarning", "server/cli.ts", "dashboard"],
      {
        input: JSON.stringify({ action, checkout: repo.root, source: dir }),
        encoding: "utf8",
        env: { PATH: process.env.PATH, HOME: home },
      },
    );
    assert.equal(result.status, 0);
    return JSON.parse(result.stdout).ok;
  };
  const otherHome = join(root, "other-home");
  mkdirSync(otherHome);
  assert.equal(read("lessons", source, otherHome), true);
  assert.equal(read("explorer", "default"), true);
  for (const dir of ["default", source, join(alias, "Project Memory")])
    for (const action of ["catalog", "lessons", "lessonChangesV1"])
      assert.equal(read(action, dir), false);
});
