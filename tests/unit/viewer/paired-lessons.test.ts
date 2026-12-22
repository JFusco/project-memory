import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { readdirSync, readFileSync, renameSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { request } from "../../../server/viewer/request.ts";
import { identity } from "../../../server/projects/identity.ts";
import { configure, disable } from "../../../server/projects/configure.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { access } from "../../../server/store/access.ts";
import { proofFixture, rule } from "../lessons/proof.ts";
import { example } from "../lessons/fixture.ts";

function snapshots(home: string) {
  return readdirSync(home)
    .sort()
    .map((f) => [f, readFileSync(join(home, f))]);
}

test("the companion lists eligible live checkouts and discloses only their evidence", (t) => {
  const p = proofFixture(t),
    { repo, home } = p;
  const { project, tree } = repo;
  const list = { action: "lessonCheckouts", version: 1, project };
  const lessons = { ...list, action: "lessons", tree };
  assert.deepEqual(request(home, list), { version: 1, checkouts: [] });
  assert.throws(() => request(home, lessons));
  assert.equal(p.submit(), "candidate");
  assert.equal(p.verify(), "verified");
  assert.deepEqual(request(home, { action: "tasks", project }), [
    {
      tree,
      root: repo.root,
      task: "mobile",
      skipped: 0,
      activityAvailable: true,
      skipReasons: {},
    },
  ]);
  p.git(
    "-C",
    repo.root,
    "worktree",
    "add",
    "--detach",
    join(p.root, "other", "demo"),
  );
  const other = identity(join(p.root, "other", "demo"));
  assert.equal(
    p.verifyAnother(
      { ...rule, hint: "Compare both batches with the expected size." },
      "Another import",
    ),
    "verified",
  );
  p.store(({ db }) =>
    db
      .prepare(
        "UPDATE sessions SET tree=?,root=? WHERE id IN (SELECT session FROM records WHERE id IN (SELECT source FROM lesson_candidates WHERE source<>?))",
      )
      .run(other.tree, other.root, p.source),
  );
  const before = snapshots(home);
  assert.deepEqual(request(home, list), {
    version: 1,
    checkouts: [tree, other.tree]
      .sort()
      .map((tree) => ({ tree, name: "demo" })),
  });
  for (const key of [tree, other.tree]) {
    const { operation, symptom } = example;
    const result = request(home, { ...lessons, tree: key }) as {
      rows: { reportedAt: number; checkedAt: number }[];
    };
    const { reportedAt, checkedAt } = result.rows[0];
    assert(
      Number.isSafeInteger(reportedAt) &&
        Number.isSafeInteger(checkedAt) &&
        checkedAt >= reportedAt,
    );
    assert.deepEqual(result, {
      version: 1,
      withheld: 0,
      rows: [
        {
          operation,
          symptom,
          client: "codex",
          reportedAt,
          checkedAt,
          evidence: "verified",
          freshness: "same",
        },
      ],
    });
  }
  const wrong = p.init("foreign");
  for (const bad of [
    { ...lessons, tree: wrong.tree },
    { ...lessons, project: wrong.project },
    { ...lessons, version: undefined },
    { ...list, version: 2 },
    { ...list, root: repo.root },
    { ...list, tree },
    { ...lessons, id: "extra" },
    { ...lessons, project: 1 },
    { ...lessons, tree: [] },
    { ...lessons, tree: "a".repeat(65) },
    { ...lessons, action: "unknown" },
  ])
    assert.throws(() => request(home, bad));
  assert.deepEqual(snapshots(home), before);
  p.git("-C", other.root, "commit", "--allow-empty", "-qm", "new revision");
  const changed = request(home, { ...lessons, tree: other.tree }) as {
    rows: { freshness: string }[];
  };
  assert.equal(changed.rows[0].freshness, "different");
  renameSync(other.root, other.root + "-moved");
  assert.throws(() => request(home, { ...lessons, tree: other.tree }));
  assert.doesNotThrow(() => request(home, lessons));
  p.store(({ db }) =>
    db.prepare("UPDATE sessions SET tree=? WHERE tree=?").run(tree, other.tree),
  );
  assert.throws(() => request(home, list));
  assert.throws(() => request(home, lessons));
  p.store((s) => setLearning(s, project, false));
  assert.throws(() => request(home, list));
  assert.throws(() => request(home, lessons));
  assert(
    !JSON.stringify(request(home, { action: "projects" })).includes(
      "lessonsVersion",
    ),
  );
});

test("a paired lesson proof recorded before the snapshot uses the snapshot clock", (t) => {
  const p = proofFixture(t),
    { repo, home } = p;
  const { project, tree } = repo;
  assert.equal(p.submit(), "candidate");
  const started = Date.now();
  let now = started;
  // Record a proof between the initial clock sample and the read snapshot.
  const clock = t.mock.method(Date, "now", () => {
    if (now === started) {
      now++;
      assert.equal(p.verify(), "verified");
      return started;
    }
    return now;
  });
  const reply = request(home, {
    action: "lessons",
    version: 1,
    project,
    tree,
  }) as {
    rows: { evidence: string; checkedAt: number }[];
  };
  clock.mock.restore();
  assert.equal(reply.rows.length, 1);
  const { evidence, checkedAt } = reply.rows[0];
  assert.deepEqual(
    { evidence, checkedAt },
    {
      evidence: "verified",
      checkedAt: started + 1,
    },
  );
});

test("discovery and refusals never migrate, expire or recover data", (t) => {
  const p = proofFixture(t),
    { repo, home } = p;
  const { project, tree } = repo;
  const legacy = p.init("legacy");
  configure(home, legacy, false);
  const disabled = p.init("disabled");
  configure(home, disabled, false);
  access(home, disabled.project, disable);
  const path = join(home, legacy.project + ".sqlite");
  const db = new DatabaseSync(path);
  try {
    db.exec(
      "DROP TABLE baseline; DROP TABLE capture_activity; DROP TABLE skip_counts",
    );
  } finally {
    db.close();
  }
  assert.equal(p.submit(), "candidate");
  p.store(({ db }) => db.exec("UPDATE lesson_candidates SET created=1"));
  const before = snapshots(home);
  const info = {
    baselineAvailable: true,
    explorerAvailable: true,
    events: false,
  };
  const expected = [
    { ...info, key: project, name: repo.name, lessonsVersion: 1 },
    { ...info, key: legacy.project, name: legacy.name },
  ].sort((a, b) => (a.key < b.key ? -1 : 1));
  assert.deepEqual(request(home, { action: "projects" }), expected);
  assert.deepEqual(
    request(home, { action: "lessonCheckouts", project, version: 1 }),
    { version: 1, checkouts: [] },
  );
  for (const key of [project, legacy.project]) {
    assert.throws(() =>
      request(home, { action: "lessons", project: key, version: 1, tree }),
    );
    assert.throws(() => request(home, { action: "unknown", project: key }));
  }
  assert.deepEqual(snapshots(home), before);
});
