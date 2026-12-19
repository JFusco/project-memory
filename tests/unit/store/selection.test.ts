import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fixture } from "../../fixture.ts";
import { access, policy } from "../../../server/store/access.ts";
import { configure } from "../../../server/projects/configure.ts";
import { advance, selection } from "../../../server/store/selection.ts";

test("only a committed save extends the store and a cleared selection keeps its version", (t) => {
  const { repo, home } = fixture(t, false);
  const scope = { tree: repo.tree, task: "mobile" };
  const format = () =>
    access(
      home,
      repo.project,
      (s) => s.db.prepare("PRAGMA user_version").get()?.user_version,
    );
  assert.equal(format(), 1);
  assert.throws(
    () =>
      access(home, repo.project, (s) => {
        advance(s.db, scope, 0, null);
        throw Error("abort");
      }),
    /abort/,
  );
  assert.equal(format(), 1);
  access(home, repo.project, (s) => advance(s.db, scope, 0, null));
  assert.equal(format(), 3);
  configure(home, repo);
  assert.equal(format(), 3);
  assert.throws(
    () => access(home, repo.project, (s) => advance(s.db, scope, 0, null)),
    /Handoff conflict/,
  );
  const state = access(home, repo.project, (s) => selection(s.db, scope));
  assert.equal(state.version, 1);
  assert.equal(state.checkpoint, null);
});
test("a reset version or a mismatched selection layout refuses all setup", (t) => {
  for (const sql of [
    "PRAGMA user_version=1",
    "DROP TABLE handoff_selection",
    "ALTER TABLE handoff_selection ADD COLUMN future TEXT",
  ]) {
    const { repo, home } = fixture(t, false);
    const file = join(home, repo.project + ".sqlite");
    access(home, repo.project, (s) => {
      advance(s.db, { tree: repo.tree, task: "mobile" }, 0, null);
      s.db.exec(sql);
    });
    const before = readFileSync(file);
    assert.throws(
      () => access(home, repo.project, policy),
      /Incompatible store/,
    );
    assert.throws(() => configure(home, repo), /Incompatible store/);
    assert.deepEqual(readFileSync(file), before);
  }
});
