import assert from "node:assert/strict";
import { mkdirSync, readdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { access } from "../../../server/store/access.ts";
import { read } from "../../../server/store/read.ts";
import { withRoster } from "../../../server/store/proposal-roster.ts";
import { unassigned } from "./unassigned-fixture.ts";

const yes = () => true;
const other = "Stopped before the last batch";

for (const registry of ["absent", "empty"]) {
  test(`a first private save grants no client access with an ${registry} registry`, async (t) => {
    const { directory, propose, decide, stored, change, connect, raw } =
      unassigned(t);
    if (registry === "empty")
      withRoster(directory, true, (lock) => assert.equal(lock.body, "[]"));
    const offer = propose();
    assert.equal(stored().installed, false);
    assert.equal((await decide(offer)).state, "saved");
    assert.equal(stored().installed, true);
    assert.deepEqual(stored().writers, []);
    assert.deepEqual(stored().copies, []);
    assert.throws(() => connect(), /Writer unavailable/);
    change("apply", ["claude"]);
    connect()({ ...raw, problem: other }, yes, yes);
    assert.equal(stored().copies.length, 1);
  });
}

test("replacing an installation without a roster during acceptance aborts the first save", async (t) => {
  const { directory, propose, decide, save, stored } = unassigned(t);
  const offer = propose();
  assert.deepEqual(readdirSync(directory), []);
  const before = stored();
  assert.equal(before.installed, false);
  let accepted = 0;
  const result = await decide(offer, save, () => {
    accepted++;
    renameSync(directory, directory + "-old");
    mkdirSync(directory, { mode: 0o700 });
    return true;
  });
  assert.equal(accepted, 1);
  assert.deepEqual(result, { state: "unavailable" });
  assert.deepEqual(stored(), before);
});

test("a first private save preserves both live client connections and stamps", async (t) => {
  const { root, git, repo, change, connect, raw, propose, decide, stored } =
    unassigned(t);
  const sibling = join(root, "second");
  git("-C", repo.root, "worktree", "add", "--detach", sibling);
  change("apply", ["claude"]);
  change("apply", ["grok"], sibling);
  const first = connect();
  const second = connect("grok", sibling);
  assert.equal(stored().installed, false);
  assert.equal((await decide(propose())).state, "saved");
  const { writers, copies } = stored();
  assert.deepEqual(copies, []);
  assert.deepEqual(
    writers.map((w) => [w.root, w.provider]),
    [
      [repo.root, "pm.local.claude"],
      [sibling, "pm.local.grok"],
    ],
  );
  first({ ...raw, problem: other }, yes, yes);
  second(raw, yes, yes);
  assert.deepEqual(
    stored().copies.map((p) => p.writer_stamp),
    writers.map((w) => w.stamp),
  );
});

test("first save cannot strand a missing approved sibling", async (t) => {
  const { root, git, repo, change, propose, decide, stored, status } =
    unassigned(t);
  const sibling = join(root, "second");
  git("-C", repo.root, "worktree", "add", "--detach", sibling);
  change("apply", ["claude"]);
  change("apply", ["grok"], sibling);
  const offer = propose();
  const before = stored();
  renameSync(sibling, sibling + "-moved");
  assert.notEqual((await decide(offer)).state, "saved");
  assert.deepEqual(stored(), before);
  assert.deepEqual(status().missing, [sibling]);
  change("revoke", ["grok"], sibling);
  assert.equal((await decide(propose())).state, "saved");
  assert.deepEqual(
    stored().writers.map((w) => w.agent),
    ["claude"],
  );
});

test("a renewed learning period cannot accept an old draft", async (t) => {
  const { propose, decide, stored, change } = unassigned(t);
  const offer = propose();
  assert.equal(change("withdraw").state, "learning-off");
  change("enable");
  const before = stored();
  assert.notEqual((await decide(offer)).state, "saved");
  assert.deepEqual(stored(), before);
  assert.equal((await decide(propose())).state, "saved");
});

for (const match of ["original", "edit"]) {
  for (const copy of ["visible", "withheld"]) {
    test(`a ${copy} proposal matching the ${match} blocks a private save without consuming the copy`, async (t) => {
      const {
        home,
        repo,
        change,
        connect,
        raw,
        propose,
        decide,
        save,
        stored,
      } = unassigned(t);
      change("apply", ["claude"]);
      const send = connect();
      send({ ...raw, problem: "Skipped the first batch" }, yes, yes);
      const offer = propose();
      const edited = { ...save, problem: other };
      send(match === "original" ? raw : { ...raw, problem: other }, yes, yes);
      const token = stored().copies[1].token;
      if (copy === "withheld")
        access(home, repo.project, ({ db }) =>
          db
            .prepare("UPDATE lesson_pending SET version=2 WHERE token=?")
            .run(token),
        );
      const before = stored();
      assert.equal(before.copies.length, 2);
      assert.notEqual((await decide(offer, edited)).state, "saved");
      assert.deepEqual(stored(), before);
      read(home, repo.project, ({ db }) => {
        assert.equal(db.prepare("SELECT 1 FROM lesson_saved").get(), undefined);
        assert.equal(
          db
            .prepare("SELECT version FROM lesson_pending WHERE token=?")
            .get(token)?.version,
          copy === "withheld" ? 2 : 1,
        );
      });
      const unrelated = { ...raw, problem: "Missed records after a retry" };
      assert.equal(
        (
          await decide(propose(unrelated), {
            ...save,
            problem: unrelated.problem,
          })
        ).state,
        "saved",
      );
      assert.deepEqual(stored(), before);
    });
  }
}
