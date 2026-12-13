import test from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { fixture } from "../../fixture.ts";
import { identity } from "../../../server/projects/identity.ts";
import { request } from "../../../server/viewer/request.ts";
test("an interrupted checkpoint can be updated but claimed records cannot reopen", (t) => {
  const { run } = fixture(t);
  const saved = run("checkpoint", { next: "old" }) as { id: string };
  function update(id: string, interrupted?: boolean) {
    return run("correct", {
      id,
      details: {
        next: "new",
        ...(interrupted === undefined ? {} : { interrupted }),
      },
    }) as { id: string; status: string };
  }
  const change = update(saved.id, true);
  assert.equal(change.status, "interrupted");
  const revised = update(change.id);
  assert.equal(revised.status, "interrupted");
  run("claim", { id: revised.id });
  assert.equal(update(revised.id, false).status, "claimed");
});
test("forget remains available after worktree removal", (t) => {
  const { git, root, home, start, run } = fixture(t);
  const dir = join(root, "temp");
  git("-C", "demo", "worktree", "add", "--detach", dir);
  const repo = identity(dir);
  const key = start("demo", "codex", "temp", repo);
  const { id } = run("checkpoint", { next: "discard" }, key, repo) as {
    id: string;
  };
  git("-C", "demo", "worktree", "remove", dir);
  const scope = { project: repo.project, tree: repo.tree, task: "demo" };
  assert.deepEqual(request(home, { ...scope, action: "forget", id }), {
    forgotten: true,
  });
  assert.deepEqual(request(home, { ...scope, action: "history" }), []);
});
