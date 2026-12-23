import assert from "node:assert/strict";
import { copyFileSync, mkdirSync, renameSync } from "node:fs";
import { DatabaseSync, StatementSync } from "node:sqlite";
import child from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { access } from "../../../../server/store/access.ts";
import { storeFile } from "../../../../server/store/file.ts";
import { setLearning } from "../../../../server/projects/learning.ts";
import { setProposalWriter } from "../../../../server/projects/proposal-writers.ts";
import { identity } from "../../../../server/projects/identity.ts";
import { enrollment } from "../../projects/proposal-fixture.ts";

const yes = () => true;
test("one live acceptance under the project reservation precedes maintenance", (t) => {
  const { home, repo, raw, stored, change, connect } = enrollment(t);
  change("apply", ["claude"]);
  const send = connect();
  access(home, repo.project, ({ db }) =>
    db.exec("INSERT INTO deliveries VALUES('sentinel',1)"),
  );
  const before = stored();
  const { file } = storeFile(home, repo.project, false);
  const competing = new DatabaseSync(file, { timeout: 0 });
  t.after(() => competing.close());
  const events: string[] = [];
  let contention: unknown;
  function reserve() {
    events.push("reserve");
    try {
      competing.exec("BEGIN IMMEDIATE; ROLLBACK");
    } catch (error) {
      contention = (error as { errcode: number }).errcode;
    }
    return false;
  }
  assert.throws(() => send(raw, () => false, reserve));
  send({ ...raw, home }, yes, reserve);
  assert.equal(events.length, 0);
  send(raw, yes, reserve);
  assert.deepEqual(events, ["reserve"]);
  assert.equal(contention, 5);
  assert.ok(before.sentinel);
  assert.deepEqual(stored(), before);
  send(raw, yes, () => {
    events.push("accepted");
    return true;
  });
  assert.deepEqual(events, ["reserve", "accepted"]);
  assert.equal(stored().sentinel, false);
  assert.equal(stored().copies.length, 1);
});

test("a missing or stale database approval cannot run expiry even with a live host", (t) => {
  const { origin, home, repo, raw, stored, change, connect } = enrollment(t);
  change("apply", ["claude"]);
  const send = connect();
  send(raw, yes, yes);
  access(home, repo.project, (s) => {
    setProposalWriter(s, { ...origin, provider: "pm.local.claude" }, true);
    s.db.exec("INSERT INTO deliveries VALUES('sentinel',1)");
  });
  let reservations = 0;
  send(raw, yes, () => {
    reservations++;
    return true;
  });
  assert.equal(stored().sentinel, true);
  access(home, repo.project, (s) => {
    setLearning(s, repo.project, false);
    setLearning(s, repo.project, true);
    s.db.exec("INSERT INTO deliveries VALUES('sentinel',1)");
  });
  send(raw, yes, () => {
    reservations++;
    return true;
  });
  assert.equal(reservations, 0);
  assert.equal(stored().sentinel, true);
  assert.deepEqual(stored().copies, []);
});

for (const changeAtCommit of ["selection", "file", "folder", "revision"]) {
  test(
    "a changed " +
      changeAtCommit +
      " before commit rolls back installation and expiry",
    (t) => {
      const { home, repo, git, raw, stored, change, connect } = enrollment(t);
      change("apply", ["claude"]);
      const send = connect();
      const { file } = storeFile(home, repo.project, false);
      access(home, repo.project, (s) =>
        s.db.exec("INSERT INTO deliveries VALUES('sentinel',1)"),
      );
      const before = stored();
      let live = true;
      const exec = DatabaseSync.prototype.exec;
      let changed = false;
      const mock = t.mock.method(
        DatabaseSync.prototype,
        "exec",
        function (this: DatabaseSync, sql: string) {
          exec.call(this, sql);
          if (!sql.includes("CREATE TABLE lesson_pending")) return;
          changed = true;
          if (changeAtCommit === "selection") live = false;
          if (changeAtCommit === "revision")
            git("-C", repo.root, "commit", "--allow-empty", "-qm", "later");
          if (changeAtCommit === "folder") {
            renameSync(home, home + "-old");
            mkdirSync(home, { mode: 0o700 });
          }
          if (changeAtCommit === "file") {
            renameSync(file, file + ".old");
            copyFileSync(file + ".old", file);
          }
        },
      );
      try {
        send(raw, () => live, yes);
      } finally {
        mock.mock.restore();
        if (changed && changeAtCommit === "folder") {
          renameSync(home, home + "-replacement");
          renameSync(home + "-old", home);
        }
        if (changed && changeAtCommit === "file")
          renameSync(file + ".old", file);
      }
      assert.ok(changed);
      assert.ok(before.sentinel);
      assert.deepEqual(stored(), before);
    },
  );
}

test("cancellation during final Git validation rolls back the first insert and expiry", (t) => {
  const { home, repo, raw, stored, change, connect } = enrollment(t);
  change("apply", ["claude"]);
  const send = connect();
  access(home, repo.project, (s) =>
    s.db.exec("INSERT INTO deliveries VALUES('sentinel',1)"),
  );
  const before = stored();
  let inserted = false,
    cancelled = false,
    observed = false,
    reservations = 0;
  const run = StatementSync.prototype.run;
  t.mock.method(
    StatementSync.prototype,
    "run",
    function (this: StatementSync, ...args: unknown[]) {
      const result = Reflect.apply(run, this, args);
      if (this.sourceSQL.startsWith("INSERT INTO lesson_pending"))
        inserted = true;
      return result;
    },
  );
  const exec = child.execFileSync;
  t.mock.method(child, "execFileSync", (...args: Parameters<typeof exec>) => {
    const result = Reflect.apply(exec, child, args);
    if (inserted && (args[1] as string[]).includes("--verify"))
      cancelled = true;
    return result;
  });
  syncBuiltinESMExports();
  const reserve = () => {
    reservations++;
    return true;
  };
  try {
    send(
      raw,
      () => {
        if (cancelled) observed = true;
        return !cancelled;
      },
      reserve,
    );
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
  assert.ok(inserted && cancelled && observed);
  assert.equal(reservations, 1);
  assert.ok(before.sentinel);
  assert.equal(before.installed, false);
  assert.deepEqual(stored(), before);
  send(raw, yes, reserve);
  assert.equal(reservations, 2);
  assert.equal(stored().copies.length, 1);
  assert.equal(stored().sentinel, false);
});

test("a submitting HEAD change during final sibling validation rolls back installation and expiry", (t) => {
  const { home, repo, root, git, raw, stored, change, connect } = enrollment(t);
  const sibling = join(root, "linked");
  git("-C", repo.root, "worktree", "add", "--detach", sibling);
  change("apply", ["claude"]);
  change("apply", ["grok"], sibling);
  const send = connect();
  access(home, repo.project, (s) =>
    s.db.exec("INSERT INTO deliveries VALUES('sentinel',1)"),
  );
  const before = stored();
  // Isolate revision ordering from wall-clock variation in Git subprocesses.
  t.mock.method(performance, "now", () => 0);
  let inserted = false,
    advanced = false,
    reservations = 0;
  const run = StatementSync.prototype.run;
  t.mock.method(
    StatementSync.prototype,
    "run",
    function (this: StatementSync, ...args: unknown[]) {
      const result = Reflect.apply(run, this, args);
      if (this.sourceSQL.startsWith("INSERT INTO lesson_pending"))
        inserted = true;
      return result;
    },
  );
  const exec = child.execFileSync;
  t.mock.method(child, "execFileSync", (...args: Parameters<typeof exec>) => {
    const result = Reflect.apply(exec, child, args);
    if (
      inserted &&
      !advanced &&
      (args[2] as { cwd?: string }).cwd === sibling &&
      (args[1] as string[]).includes("--verify")
    ) {
      advanced = true;
      git("-C", repo.root, "commit", "--allow-empty", "-qm", "later");
    }
    return result;
  });
  syncBuiltinESMExports();
  const reserve = () => {
    reservations++;
    return true;
  };
  try {
    send(raw, yes, reserve);
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
  assert.ok(inserted && advanced);
  assert.equal(reservations, 1);
  assert.equal(before.installed, false);
  assert.ok(before.sentinel);
  const latest = identity(repo.root).revision;
  assert.notEqual(latest, repo.revision);
  assert.deepEqual(stored(), before);
  send(raw, yes, reserve);
  assert.equal(reservations, 2);
  assert.equal(stored().installed, true);
  assert.equal(stored().writers.length, 2);
  assert.equal(stored().copies.length, 1);
  assert.equal(stored().copies[0].revision, latest);
  assert.equal(stored().sentinel, false);
});
