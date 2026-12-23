import assert from "node:assert/strict";
import child from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { identity } from "../../../server/projects/identity.ts";
import { enrollment } from "./proposal-fixture.ts";

test("a combined result cannot redirect an ambiguous path to a different checkout", (t) => {
  const { repo } = enrollment(t);
  const dir = join(repo.root, ".git");
  const fields = [repo.root, dir, dir, repo.revision];
  let reply = fields.join("\n");
  t.mock.method(child, "execFileSync", () => reply);
  syncBuiltinESMExports();
  try {
    const read = () => identity(repo.root, performance.now() + 2500);
    assert.deepEqual(read(), repo);
    for (const i of [0, 1, 2]) {
      reply = fields
        .map((value, k) => (i === k ? value + " " : value))
        .join("\n");
      assert.throws(read, /Invalid checkout/);
    }
    reply = ["unexpected", ...fields].join("\n");
    assert.throws(read, /Invalid checkout/);
    reply = repo.root;
    assert.throws(read, /Invalid checkout/);
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
});

test("each deadline-bound identity check uses one Git result and observes a new worktree revision", (t) => {
  const { git, repo, root } = enrollment(t);
  const next = join(root, "second checkout");
  git("-C", repo.root, "worktree", "add", "--detach", next);
  const linked = identity(next);
  assert.equal(linked.project, repo.project);
  assert.notEqual(linked.tree, repo.tree);
  const exec = child.execFileSync;
  let reads = 0;
  t.mock.method(child, "execFileSync", (...args: Parameters<typeof exec>) => {
    if (args[0] === "git" && (args[1] as string[])[0] === "rev-parse") reads++;
    return Reflect.apply(exec, child, args);
  });
  syncBuiltinESMExports();
  try {
    assert.deepEqual(identity(next, performance.now() + 2500), linked);
    assert.equal(reads, 1);
    git("-C", next, "commit", "--allow-empty", "-qm", "new");
    const after = identity(next, performance.now() + 2500);
    assert.equal(reads, 2);
    assert.notEqual(after.revision, linked.revision);
    assert.deepEqual({ ...after, revision: linked.revision }, linked);
    assert.throws(
      () => identity(next, performance.now() - 1),
      /Reservation expired/,
    );
    assert.equal(reads, 2);
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
});
