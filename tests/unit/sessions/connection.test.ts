import assert from "node:assert/strict";
import { test } from "node:test";
import { fixture } from "../../fixture.ts";
import { operate } from "../../../server/sessions/operate.ts";
import { access, type Store } from "../../../server/store/access.ts";
import {
  chat,
  connection,
  reserve,
  requireConnection,
} from "../../../server/sessions/connection.ts";
import { tasks } from "../../../server/viewer/tasks.ts";
import { automatic } from "../../../server/sessions/automatic.ts";

test("an unbound reservation excludes manual keys, task lists and capture", (t) => {
  const { home, repo, start } = fixture(t);
  const visit = <T>(fn: (s: Store) => T) => access(home, repo.project, fn);
  const owner = connection(chat(repo, "claude", "fresh", "fixture"));
  const before = visit((s) => tasks(s));
  visit((s) => reserve(s, owner));
  assert.deepEqual(
    visit((s) => tasks(s)),
    before,
  );
  assert.throws(
    () => visit((s) => operate(s, repo, owner.id, "history", {})),
    /Expected exact ID/,
  );
  assert.throws(
    () =>
      visit((s) =>
        operate(s, repo, owner.id, "checkpoint", { next: "Reject." }),
      ),
    /Expected exact ID/,
  );
  assert.throws(() => start("extra", "claude", "fresh"), /UNIQUE/);
  assert.equal(
    visit((s) =>
      automatic(s, repo, {
        agent: "claude",
        native: "fresh",
        kind: "prompt",
        prompt: "Check output",
      }),
    ),
    undefined,
  );
  visit((s) => {
    requireConnection(s, owner);
    assert.equal(s.db.prepare("SELECT count(*) AS n FROM records").get()?.n, 0);
  });
});

test("replacement is atomic and checks the exact unbound incumbent", (t) => {
  const { repo, home } = fixture(t, false);
  const start = chat(repo, "codex", "one", "fixture");
  const first = connection(start);
  const next = connection(start);
  const run = (sql: string) =>
    access(home, repo.project, (s) => s.db.exec(sql));
  const replace = () =>
    access(home, repo.project, (s) => reserve(s, next, first));
  access(home, repo.project, (s) => reserve(s, first));
  // Force the second half to fail by reserving the replacement ID under
  // another native. Retirement must roll back along with the failed insert.
  access(home, repo.project, ({ db }) =>
    db.prepare("INSERT INTO sessions(id,active) VALUES(?,0)").run(next.id),
  );
  assert.throws(replace, /UNIQUE/);
  access(home, repo.project, (s) => requireConnection(s, first));
  access(home, repo.project, ({ db }) =>
    db.prepare("DELETE FROM sessions WHERE id=?").run(next.id),
  );
  run("UPDATE sessions SET task='claimed' WHERE task IS NULL");
  assert.throws(replace, /Connection changed/);
  run("UPDATE sessions SET task=NULL WHERE task='claimed'");
  replace();
  assert.throws(replace, /Connection changed/);
  access(home, repo.project, (s) => requireConnection(s, next));
});
