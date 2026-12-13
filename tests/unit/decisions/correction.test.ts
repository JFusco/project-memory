import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "../../fixture.ts";
import { request } from "../../../server/viewer/request.ts";
test("correction invalidates preview and old search, forgetting clears UI and search", (t) => {
  const { repo, home, run } = fixture(t);
  const { id } = run("checkpoint", {
    next: "CoralQuartz",
    failed: "old path",
  }) as { id: string };
  const details = { next: "LimeQuartz", decision: "try again" };
  const revised = run("correct", { id, details }) as { id: string };
  assert.throws(() => run("preview", { id }));
  assert.deepEqual(run("history", { query: "CoralQuartz" }), []);
  run("checkpoint", { next: "another handoff" });
  const scope = { project: repo.project, tree: repo.tree, task: "mobile" };
  const result = request(home, {
    ...scope,
    action: "history",
    query: "LimeQuartz",
  });
  assert.match(JSON.stringify(result), /LimeQuartz/);
  assert.doesNotMatch(JSON.stringify(result), /old path/);
  request(home, { ...scope, action: "forget", id: revised.id });
  assert.deepEqual(run("history", { query: "LimeQuartz" }), []);
  assert.throws(() =>
    request(home, { ...scope, action: "preview", id: revised.id }),
  );
});
