import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fixture } from "../../fixture.ts";
import { configure, disable } from "../../../server/projects/configure.ts";
import { identity } from "../../../server/projects/identity.ts";
import { access } from "../../../server/store/access.ts";
import { captureOverview } from "../../../server/viewer/capture-overview.ts";

const empty = {
  totals: { total: 0, prompt: 0, tool: 0, stop: 0, checkpoint: 0 },
  skipped: 0,
};

test("dashboard discovers only the default activity folder and rereads capture policy on each launch", (t) => {
  const { root, home, init } = fixture(t);
  const support = join(root, "Library", "Application Support");
  const activity = join(support, "Project Memory");
  const request = (input: object) =>
    JSON.parse(
      execFileSync(
        process.execPath,
        ["--disable-warning=ExperimentalWarning", "server/cli.ts", "dashboard"],
        {
          input: JSON.stringify(input),
          encoding: "utf8",
          env: {
            HOME: root,
            PATH: process.env.PATH,
            PROJECT_MEMORY_HOME: home,
          },
        },
      ),
    );
  const totals = { action: "captureTotals" };
  assert.deepEqual(request(totals), { rows: [], incomplete: false });
  assert(!existsSync(activity));
  mkdirSync(support, { recursive: true });
  const repo = init("Atlas");
  configure(activity, repo, true);
  configure(activity, init("Saved"), false);
  const off = init("Disabled");
  configure(activity, off, true);
  access(activity, off.project, disable);
  const file = join(activity, repo.project + ".sqlite");
  const before = readFileSync(file);
  const expected = {
    rows: [{ name: "Atlas", value: empty }],
    incomplete: false,
  };
  assert.deepEqual(request(totals), expected);
  assert.deepEqual(request(totals), expected);
  assert.equal(request({ action: "captureClients" }).rows[0].value.length, 5);
  for (const extra of [
    { source: home },
    { checkout: repo.root },
    { project: repo.project },
  ])
    assert.equal(request({ ...totals, ...extra }).ok, false);
  assert.deepEqual(readFileSync(file), before);
  configure(activity, repo, false);
  assert.deepEqual(request(totals), { rows: [], incomplete: false });
});

test("a damaged database leaves other capture-enabled projects visible with a warning", (t) => {
  const { home, init } = fixture(t);
  configure(home, init("Atlas"), true);
  writeFileSync(join(home, "e".repeat(64) + ".sqlite"), "bad", { mode: 0o600 });
  const result = captureOverview(home, false);
  assert.equal(result.incomplete, true);
  assert.deepEqual(result.rows.map((r) => r.name).sort(), ["Atlas", "demo"]);
});

test("one project spans worktrees, with client recency limited to retained capture events", (t) => {
  const { home, repo, root, git, start, run, key } = fixture(t);
  const event = {
    agent: "claude",
    mode: "interactive",
    kind: "prompt",
    prompt: "Test dashboard",
    eventId: "first",
  };
  run("observe", { ...event, native: "first" });
  run("checkpoint", { next: "Review test coverage" });
  git("-C", repo.root, "worktree", "add", "--detach", join(root, "copy"));
  const other = identity(join(root, "copy"));
  const sibling = start("other", "claude", "other", other);
  run(
    "observe",
    { ...event, native: "other", eventId: "second" },
    sibling,
    other,
  );
  const now = Date.now();
  access(home, repo.project, ({ db }) => {
    db.prepare(
      "UPDATE records SET created=1 WHERE session=? AND kind='prompt'",
    ).run(key);
    db.prepare(
      "UPDATE records SET created=? WHERE session=? AND kind='prompt'",
    ).run(now - 42, sibling);
    db.prepare(
      "INSERT INTO sessions(id,tree,root,task,agent,native,active,skipped) VALUES('live-private',?,?,'mobile','claude','example',1,4)",
    ).run(repo.tree, repo.root);
    db.prepare(
      "INSERT INTO records(id,session,kind,created) VALUES('other','live-private','prompt',?)",
    ).run(now);
  });
  const file = join(home, repo.project + ".sqlite");
  const before = readFileSync(file);
  assert.deepEqual(captureOverview(home, false, now), {
    incomplete: false,
    rows: [
      {
        name: "demo",
        value: {
          totals: { ...empty.totals, total: 2, prompt: 1, checkpoint: 1 },
          skipped: 0,
        },
      },
    ],
  });
  assert.deepEqual(captureOverview(home, true, now), {
    incomplete: false,
    rows: [
      {
        name: "demo",
        value: [
          { agent: "claude", total: 1, latest: now - 42 },
          ...["codex", "cursor", "grok", "grok-build"].map((agent) => ({
            agent,
            total: 0,
            latest: null,
          })),
        ],
      },
    ],
  });
  assert.deepEqual(readFileSync(file), before);
});

test("invalid numeric fields cannot leak text or hide other projects", (t) => {
  const { home, init, repo, key } = fixture(t);
  configure(home, init("Atlas"), true);
  access(home, repo.project, ({ db }) => {
    db.prepare("UPDATE sessions SET skipped=-1 WHERE id=?").run(key);
    db.prepare(
      "INSERT INTO records(id,session,kind,created) VALUES('bad',?,'prompt','unexpected text')",
    ).run(key);
  });
  for (const clients of [true, false]) {
    const result = captureOverview(home, clients);
    assert.equal(result.incomplete, true);
    assert.deepEqual(
      result.rows.map((r) => r.name),
      ["Atlas"],
    );
    assert(!JSON.stringify(result).includes("unexpected text"));
  }
});
