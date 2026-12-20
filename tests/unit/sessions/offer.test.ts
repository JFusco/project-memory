import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { constants } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { access, type Store } from "../../../server/store/access.ts";
import { advance } from "../../../server/store/selection.ts";
import {
  chat,
  connection,
  reserve,
} from "../../../server/sessions/connection.ts";
import { offer } from "../../../server/sessions/offer.ts";
import { permission, setPermission } from "../../../server/projects/grants.ts";
import { checkpoint } from "../../../server/decisions/checkpoint.ts";
import { title } from "../../../server/privacy/title.ts";
import { fixture } from "../../fixture.ts";

function setup(
  t: TestContext,
  run: (
    s: Store,
    add: (name: string, tree?: string) => string,
    list: (clock?: () => number) => ReturnType<typeof offer>,
    c: ReturnType<typeof connection>,
  ) => void,
) {
  const { home, repo } = fixture(t, false);
  access(home, repo.project, (s) => {
    const c = connection(chat(repo, "codex", "first-chat", "local"));
    reserve(s, c);
    assert.throws(() => offer(s, c, undefined));
    setPermission(s, c, true);
    const stamp = permission(s, c);
    const add = (name: string, tree = c.tree) => {
      const task = "handoff:" + randomUUID();
      const user = { ...c, id: "live-" + randomUUID(), tree, task };
      s.db
        .prepare(
          "INSERT INTO sessions(id,tree,root,agent,native,task,active) VALUES(?,?,?,?,?,?,0)",
        )
        .run(user.id, tree, c.root, c.agent, c.native, task);
      const entry = checkpoint(s, user, repo.revision, {
        next: "Private fixture",
      });
      advance(s.db, user, 0, entry.id);
      s.db
        .prepare("INSERT INTO handoff_titles VALUES(?,?,?)")
        .run(tree, task, name);
      return task;
    };
    run(s, add, (clock) => offer(s, c, stamp, clock), c);
  });
}

test("only active eligible labels and fresh choices, with body reads forbidden", (t) =>
  setup(t, (s, add, list, c) => {
    add("Other checkout", "elsewhere");
    const cleared = add("Finished");
    advance(s.db, { tree: c.tree, task: cleared }, 1, null);
    assert.deepEqual(list().view.choices, []);
    const hidden = add("Daily totals");
    add("Daily totals");
    s.db.setAuthorizer((op, table, col) =>
      op === constants.SQLITE_READ && table === "records" && col === "content"
        ? constants.SQLITE_DENY
        : constants.SQLITE_OK,
    );
    assert.throws(() => s.db.prepare("SELECT content FROM records"));
    const a = list(),
      b = list();
    assert.equal(a.view.complete, true);
    assert.equal(a.view.untrusted, true);
    assert.deepEqual(
      a.view.choices.map((row) => row.title),
      ["Daily totals", "Daily totals"],
    );
    assert.equal(new Set(a.view.choices.map((row) => row.choice)).size, 2);
    assert.doesNotMatch(
      JSON.stringify(a.view),
      /checkout|Private fixture|handoff:|version|checkpoint|agent|root|task/,
    );
    assert.ok(!JSON.stringify(a.view).includes(hidden));
    assert.throws(() => a.consume(s, c, b.view.start));
    assert.throws(() => a.consume(s, c, a.view.start));
    assert.equal(b.consume(s, c, b.view.start), null);
    assert.throws(() => b.consume(s, c, b.view.start));
    s.db.setAuthorizer(null);
  }));

test("broken references, missing labels, filtering and truncation withhold every choice", (t) =>
  setup(t, (s, add, list) => {
    add("API timeout");
    const second = add("API timeout retry");
    assert.equal(list().view.choices.length, 2);
    for (const sql of [
      "UPDATE handoff_titles SET title='bad/path'",
      "DELETE FROM handoff_titles",
      "UPDATE handoff_selection SET checkpoint='missing'",
    ]) {
      s.db.exec("SAVEPOINT incomplete");
      s.db.prepare(sql + " WHERE task=?").run(second);
      assert.throws(() => list());
      s.db.exec("ROLLBACK TO incomplete; RELEASE incomplete");
    }
    for (let i = 0; i < 18; i++) add("More work");
    assert.equal(list().view.choices.length, 20);
    add("Excess");
    assert.throws(() => list(), /Too many/);
    for (const value of [
      "",
      "token",
      "some/file",
      "first\nlast",
      "a".repeat(57),
    ])
      assert.throws(() => title(value));
  }));

test("temporary choices require the original complete snapshot and permission", (t) =>
  setup(t, (s, add, list, c) => {
    let now = 0;
    const first = list(() => now);
    now = 120000;
    assert.throws(() => first.consume(s, c, first.view.start));
    const empty = list();
    const task = add("Daily totals");
    assert.throws(() => empty.consume(s, c, empty.view.start));
    const stale = list();
    advance(s.db, { tree: c.tree, task }, 1, null);
    assert.throws(() => stale.consume(s, c, stale.view.choices[0].choice));
    const revoked = list();
    setPermission(s, c, false);
    setPermission(s, c, true);
    assert.throws(() => revoked.consume(s, c, revoked.view.start));
    assert.throws(() => list());
  }));
