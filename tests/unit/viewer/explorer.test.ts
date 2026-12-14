import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { fixture } from "../../fixture.ts";
import { request } from "../../../server/viewer/request.ts";
import { identity } from "../../../server/projects/identity.ts";
import { access } from "../../../server/store/access.ts";
import { disable } from "../../../server/projects/configure.ts";
import type { explorer } from "../../../server/viewer/explorer.ts";
import type { projectRecords } from "../../../server/retrieval/project.ts";

test("graph pages preserve shared tasks, worktree identity and project totals", (t) => {
  const { repo, run, git, root, home, start, key } = fixture(t);
  const base = { project: repo.project };
  const graph = (offset = 0) =>
    request(home, { ...base, action: "explorer", offset }) as ReturnType<
      typeof explorer
    >;
  const browse = (details: unknown = {}, offset = 0) =>
    request(home, {
      ...base,
      action: "records",
      details,
      offset,
    }) as ReturnType<typeof projectRecords>;
  const other = join(root, "secondary");
  git("-C", repo.root, "worktree", "add", "--detach", other);
  const sibling = identity(other);
  run(
    "checkpoint",
    { next: "separate" },
    start("mobile", "codex", "other", sibling),
    sibling,
  );
  for (let i = 0; i < 4; i++)
    run(
      "checkpoint",
      { next: "Task" },
      start("task-" + i, "codex", "work-" + i),
    );
  const member = start("mobile", "codex", "another");
  run("checkpoint", { next: "Shared" }, member);
  const event = {
    agent: "claude",
    native: "first",
    mode: "interactive",
    kind: "prompt",
  };
  run("observe", { ...event, prompt: "unmatched", eventId: "nothing" });
  run("observe", { ...event, prompt: "test layout", eventId: "saved" });
  for (let i = 0; i < 25; i++) run("checkpoint", { next: "Check " + i });
  const page = graph();
  const pick = (offset: number) =>
    request(home, { ...base, action: "tasks", offset }) as unknown[];
  assert.equal(pick(0).length, 6);
  assert.equal(pick(5).length, 1);
  assert.throws(() => pick(-1));
  assert.equal(page.more, true);
  assert.equal(page.skipped, 1);
  assert.equal(page.skipReasons.noTopic, 1);
  assert.equal(page.totals?.total, 32);
  const all = [...page.links, ...graph(5).links];
  assert.equal(all.length, 7);
  const shared = all.filter(
    (row) => row.tree === repo.tree && row.task === "mobile",
  );
  assert.equal(shared.length, 2);
  assert.equal(shared[0].topics, "test layout");
  assert.ok(shared.every((r) => r.treeTotal === 31));
  assert.equal(browse({ tree: sibling.tree, task: "mobile" }).items.length, 1);
  assert.equal(browse({ agent: "codex" }).items.length, 6);
  assert.equal(browse({ tree: repo.tree, task: "mobile" }).more, true);
  assert.equal(browse({}, 25).items.length, 7);
  assert.ok(!JSON.stringify([page, browse()]).includes(key));
  assert.ok(!JSON.stringify([page, browse()]).includes(root));
  assert.throws(() => browse({ task: "mobile" }));
  assert.throws(() => browse({ root }));
  assert.throws(() => graph(-1));
  const hit = browse().items[0];
  const scope = { ...base, tree: repo.tree, task: "mobile", id: hit.id };
  assert.equal(
    (request(home, { ...scope, action: "history" }) as unknown[]).length,
    1,
  );
  request(home, { ...scope, action: "forget" });
  assert.equal(graph().totals?.total, 31);
  access(home, repo.project, disable);
  assert.throws(() => graph());
  assert.throws(() => browse());
});
