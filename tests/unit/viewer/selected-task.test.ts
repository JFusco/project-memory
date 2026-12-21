import { test } from "node:test";
import assert from "node:assert/strict";
import { renameSync } from "node:fs";
import { join } from "node:path";
import { fixture } from "../../fixture.ts";
import { request } from "../../../server/viewer/request.ts";
import type { history } from "../../../server/retrieval/history.ts";

test("a missing checkout allows history and forgetting but not a claim", (t) => {
  const { repo, root, run, home } = fixture(t);
  const { id } = run("checkpoint", { next: "Check spacing" }) as { id: string };
  const scope = { project: repo.project, tree: repo.tree, task: "mobile", id };
  const read = () =>
    request(home, { ...scope, action: "history" }) as ReturnType<
      typeof history
    >;
  assert.deepEqual(
    read().map((r) => [r.id, r.changed]),
    [[id, false]],
  );
  renameSync(repo.root, join(root, "moved"));
  assert.deepEqual(
    read().map((r) => [r.id, r.changed]),
    [[id, true]],
  );
  assert.throws(() => request(home, { ...scope, action: "claim" }), {
    message: "Missing checkout",
  });
  assert.equal(read()[0].status, "ready");
  request(home, { ...scope, action: "forget" });
  assert.deepEqual(read(), []);
});

test("a replacement checkout at the same path cannot read the task", (t) => {
  const { repo, root, run, home, init } = fixture(t);
  run("checkpoint", { next: "Inspect layout" });
  const read = () =>
    request(home, {
      project: repo.project,
      tree: repo.tree,
      task: "mobile",
      action: "history",
    }) as ReturnType<typeof history>;
  const before = read();
  assert.equal(before.length, 1);
  const old = join(root, "original");
  renameSync(repo.root, old);
  const replacement = init("demo");
  assert.notEqual(replacement.project, repo.project);
  assert.throws(read, { name: "Error", message: "" });
  renameSync(replacement.root, join(root, "replacement"));
  renameSync(old, repo.root);
  assert.deepEqual(read(), before);
});
