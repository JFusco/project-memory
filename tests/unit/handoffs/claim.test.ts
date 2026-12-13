import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolve } from "node:path";
import { fixture } from "../../fixture.ts";
import { identity } from "../../../server/projects/identity.ts";
import { configure } from "../../../server/projects/configure.ts";
test("one winner across processes, exact scopes and revision warnings", async (t) => {
  const { home, root, git, repo, run, start, init, key } = fixture(t);
  const { id } = run("checkpoint", {
    next: "verify mobile",
    interrupted: true,
  }) as { id: string };
  const other = start("search", "claude", "second");
  assert.deepEqual(run("history", {}, other), []);
  assert.throws(() => run("claim", { id }, other));
  git("-C", "demo", "worktree", "add", "--detach", resolve(root, "other"));
  const tree = identity(resolve(root, "other"));
  assert.equal(tree.project, repo.project);
  assert.notEqual(tree.tree, repo.tree);
  assert.throws(() => run("history", {}, key, tree));
  assert.deepEqual(
    run("history", {}, start("mobile", "codex", "third", tree), tree),
    [],
  );
  const beta = init("beta");
  assert.throws(() => run("history", {}, key, beta));
  configure(home, beta);
  assert.throws(() => run("history", {}, key, beta));
  git("-C", "demo", "commit", "--allow-empty", "-qm", "advance");
  assert.match(
    JSON.stringify(run("preview", { id }, key, identity(repo.root))),
    /"changed":true/,
  );
  assert.match(JSON.stringify(run("preview", { id })), /interrupted/);
  const claims = await Promise.allSettled(
    [key, start("mobile", "codex", "fourth")].map((k) =>
      promisify(execFile)(
        process.execPath,
        [resolve("server/cli.ts"), "claim", k, id],
        { cwd: repo.root, env: { ...process.env, PROJECT_MEMORY_HOME: home } },
      ),
    ),
  );
  assert.equal(claims.filter((c) => c.status === "fulfilled").length, 1);
  assert.throws(() => run("claim", { id }));
});
