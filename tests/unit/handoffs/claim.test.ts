import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolve } from "node:path";
import { fixture } from "../../fixture.ts";
import { identity } from "../../../server/projects/identity.ts";
import { configure } from "../../../server/projects/configure.ts";

test("claim scope separates tasks, checkouts and projects", (t) => {
  const { home, root, git, repo, run, start, init, key } = fixture(t);
  const { id } = run("checkpoint", {
    next: "verify mobile",
    interrupted: true,
  }) as { id: string };
  assert.partialDeepStrictEqual(run("preview", { id }), {
    id,
    status: "interrupted",
    changed: false,
  });
  const other = start("search", "claude", "second");
  assert.deepEqual(run("history", {}, other), []);
  assert.throws(() => run("claim", { id }, other), {
    message: "Unavailable checkpoint",
  });
  git("-C", "demo", "worktree", "add", "--detach", resolve(root, "other"));
  const tree = identity(resolve(root, "other"));
  assert.equal(tree.project, repo.project);
  assert.notEqual(tree.tree, repo.tree);
  assert.throws(() => run("history", {}, key, tree), {
    message: "Session unavailable",
  });
  assert.deepEqual(
    run("history", {}, start("mobile", "codex", "third", tree), tree),
    [],
  );
  const beta = init("beta");
  assert.throws(() => run("history", {}, key, beta), {
    code: "ENOENT",
    path: resolve(home, beta.project + ".sqlite"),
  });
  configure(home, beta);
  assert.throws(() => run("history", {}, key, beta), {
    message: "Session unavailable",
  });
  const local = start("mobile", "codex", "local", beta);
  assert.deepEqual(run("history", {}, local, beta), []);
  git("-C", "demo", "commit", "--allow-empty", "-qm", "advance");
  assert.partialDeepStrictEqual(
    run("preview", { id }, key, identity(repo.root)),
    {
      id,
      status: "interrupted",
      changed: true,
    },
  );
});

test("concurrent CLI claims produce one winner and one public refusal", async (t) => {
  const { home, repo, run, start, key, git } = fixture(t);
  const { id } = run("checkpoint", {
    next: "verify mobile",
    interrupted: true,
  }) as { id: string };
  git("-C", "demo", "commit", "--allow-empty", "-qm", "advance");
  const fourth = start("mobile", "codex", "fourth");
  assert.partialDeepStrictEqual(run("preview", { id }, fourth), {
    id,
    status: "interrupted",
  });
  const claims = await Promise.allSettled(
    [key, fourth].map((k) =>
      promisify(execFile)(
        process.execPath,
        [
          "--disable-warning=ExperimentalWarning",
          resolve("server/cli.ts"),
          "claim",
          k,
          id,
        ],
        { cwd: repo.root, env: { ...process.env, PROJECT_MEMORY_HOME: home } },
      ),
    ),
  );
  const winner = claims.find((c) => c.status === "fulfilled");
  const refused = claims.find((c) => c.status === "rejected");
  assert.ok(winner && refused);
  assert.partialDeepStrictEqual(JSON.parse(winner.value.stdout), {
    id,
    status: "claimed",
    changed: true,
  });
  assert.equal(refused.reason.code, 1);
  assert.equal(refused.reason.stdout, "");
  assert.equal(
    refused.reason.stderr.trim(),
    "Project Memory unavailable. Check project, policy, session and input.",
  );
  assert.partialDeepStrictEqual(run("preview", { id }), {
    id,
    status: "claimed",
  });
  assert.throws(() => run("claim", { id }), { message: "Unavailable handoff" });
});
