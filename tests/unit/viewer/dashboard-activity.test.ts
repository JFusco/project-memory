import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { dashboard } from "../../../server/viewer/dashboard.ts";
import { localDay } from "../../../server/retention/day.ts";
import { identity } from "../../../server/projects/identity.ts";
import type { explorer } from "../../../server/viewer/explorer.ts";
import type { projectRecords } from "../../../server/retrieval/project.ts";

test("retained record counts, checkpoints, latest topics and daily counts have distinct windows", (t) => {
  const { home, repo, key, start } = fixture(t);
  const skip = start("empty", "codex", "missing");
  const now = Date.now();
  const edge = now - 30 * 86400000;
  const expired = randomUUID(),
    hidden = randomUUID();
  access(home, repo.project, ({ db }) => {
    db.prepare(
      "INSERT INTO sessions(id,tree,root,task,agent,native,active,skipped) VALUES('live-hidden',?,?,'mobile','claude','example',1,11)",
    ).run(repo.tree, repo.root);
    const add = db.prepare(
      "INSERT INTO records(id,session,kind,created,content) VALUES(?,?,?,?,?)",
    );
    for (const kind of ["prompt", "tool", "stop"]) {
      add.run(
        kind === "stop" ? expired : randomUUID(),
        key,
        kind,
        edge,
        '{"summary":"expired"}',
      );
      add.run(randomUUID(), key, kind, edge + 1, '{"summary":"layout"}');
    }
    add.run(hidden, "live-hidden", "prompt", now, '{"summary":"private"}');
    add.run(
      randomUUID(),
      key,
      "checkpoint",
      edge - 86400000,
      '{"next":"Keep this"}',
    );
    const count = db.prepare(
      "INSERT INTO capture_activity VALUES(?,?,2,?,'',?)",
    );
    count.run(key, localDay(now, -30), "saved", 6);
    count.run(key, localDay(now, -29), "saved", 2);
    count.run(skip, localDay(now), "privacy", 3);
    count.run(key, localDay(now), "privacy", 1);
    count.run("live-hidden", localDay(now), "privacy", 11);
    const reason = db.prepare("INSERT INTO skip_counts VALUES(?,?,?)");
    reason.run(key, "privacy", 1);
    reason.run(skip, "privacy", 3);
    reason.run(skip, "noTopic", 1);
    reason.run("live-hidden", "privacy", 11);
    db.prepare("UPDATE sessions SET skipped=4 WHERE id=?").run(skip);
    db.prepare("UPDATE sessions SET skipped=1 WHERE id=?").run(key);
  });
  const request = (action: string, extra = {}) =>
    dashboard({ checkout: repo.root, source: home, action, ...extra }, now);
  const graph = request("explorer").data?.value as ReturnType<typeof explorer>;
  assert.deepEqual(
    { ...graph.totals },
    { total: 4, prompt: 1, tool: 1, stop: 1, checkpoint: 1 },
  );
  assert.equal(graph.links.length, 1);
  assert.equal(graph.links[0].topics, "layout");
  assert.equal(graph.skipped, 5);
  assert.deepEqual(graph.skipReasons, { privacy: 4, noTopic: 1 });
  const totals = (extra = {}) =>
    (
      request("daily", extra).data?.value as {
        outcome: string;
        total: number;
      }[]
    ).map((x) => [x.outcome, x.total]);
  assert.deepEqual(totals(), [
    ["privacy", 4],
    ["saved", 2],
  ]);
  assert.deepEqual(totals({ tree: repo.tree, task: "empty" }), [
    ["privacy", 3],
  ]);
  const full = request("records");
  assert(full.data);
  const stamp = full.data.stamp;
  for (const id of [expired, hidden])
    assert.deepEqual(request("record", { id, stamp }), {
      ok: false,
      state: "stale-selection",
    });
  for (const query of ["expired", "private"])
    assert.equal(
      (
        request("records", { query }).data?.value as ReturnType<
          typeof projectRecords
        >
      ).items.length,
      0,
    );
});

test("timeline search, pages and details keep the same worktree, client and event filters", (t) => {
  const { home, repo, start, run, git, root, key } = fixture(t);
  git("-C", repo.root, "worktree", "add", "--detach", join(root, "second"));
  const other = identity(join(root, "second"));
  run(
    "checkpoint",
    { next: "Other checkout" },
    start("mobile", "codex", "sibling", other),
    other,
  );
  run(
    "checkpoint",
    { next: "Review responsive layout" },
    start("mobile", "codex", "peer"),
  );
  for (let i = 0; i < 5; i++)
    run(
      "checkpoint",
      { next: "Review" },
      start("item-" + i, "codex", "more-" + i),
    );
  run(
    "checkpoint",
    { next: "Review sibling layout" },
    start("mobile", "claude", "second-mobile", other),
    other,
  );
  run(
    "checkpoint",
    { next: "Review alternate layout" },
    start("item-0", "claude", "first-item"),
  );
  for (let i = 0; i < 26; i++)
    run("checkpoint", { next: "Review responsive layout " + i });
  const ask = (action: string, opts = {}) =>
    dashboard({ action, checkout: repo.root, source: home, ...opts });
  const filter = { tree: repo.tree, task: "mobile", agent: "claude" };
  const request = { filter, kind: "checkpoint", query: "réview layout" };
  const page = ask("records", request);
  assert(page.data);
  const first = page.data.value as ReturnType<typeof projectRecords>;
  assert.equal(first.items.length, 25);
  assert(first.more);
  const last = ask("records", { ...request, offset: 25 }).data
    ?.value as typeof first;
  assert.equal(last.items.length, 1);
  assert(!last.more);
  const expected = Array.from(
    { length: 26 },
    (_, i) => "Review responsive layout " + i,
  );
  assert.deepEqual(
    [...first.items, ...last.items].map((item) => item.details.next).sort(),
    expected.sort(),
  );
  const byAgent = (offset: number) =>
    ask("records", { ...request, filter: { agent: "claude" }, offset }).data
      ?.value as typeof first;
  const all = byAgent(0),
    rest = byAgent(25);
  assert.equal(all.items.length, 25);
  assert(all.more);
  assert.equal(rest.items.length, 3);
  assert(!rest.more);
  assert.deepEqual(
    [...all.items, ...rest.items].map((item) => item.details.next).sort(),
    [...expected, "Review sibling layout", "Review alternate layout"].sort(),
  );
  const id = first.items[0].id;
  const selected = { ...request, stamp: page.data.stamp, id };
  const reply = ask("record", selected);
  assert(reply.ok);
  assert(!JSON.stringify(reply).includes(root));
  assert(!JSON.stringify(reply).includes(key));
  for (const changed of [
    { query: "other" },
    { kind: "tool" },
    { filter: { ...filter, agent: "codex" } },
    { filter: { ...filter, tree: other.tree } },
  ]) {
    assert.equal(
      ask("record", { ...selected, ...changed }).state,
      "stale-selection",
    );
  }
  for (const bad of [
    { filter: { task: "mobile" } },
    { kind: "other" },
    { query: "***" },
    { offset: -1 },
  ]) {
    assert.equal(ask("records", bad).state, "unavailable");
  }
  const graph = (offset: number) =>
    ask("explorer", { offset }).data?.value as ReturnType<typeof explorer>;
  const top = graph(0),
    bottom = graph(5);
  assert(top.more);
  assert(!bottom.more);
  const links = [...top.links, ...bottom.links];
  assert.equal(links.length, 10);
  assert.equal(bottom.totals?.total, 35);
  const mobile = links.find(
    (link) =>
      link.tree === repo.tree &&
      link.task === "mobile" &&
      link.agent === "claude",
  );
  assert.equal(mobile?.records, 26);
  assert.equal(mobile.agentTotal, 28);
  run("forget", { id });
  assert.equal(ask("record", selected).state, "stale-selection");
});
