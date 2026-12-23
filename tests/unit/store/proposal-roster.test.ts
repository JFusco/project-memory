import assert from "node:assert/strict";
import {
  chmodSync,
  copyFileSync,
  cpSync,
  existsSync,
  readdirSync,
  renameSync,
} from "node:fs";
import { join } from "node:path";
import { DatabaseSync, StatementSync } from "node:sqlite";
import test from "node:test";
import { enrollment } from "../projects/proposal-fixture.ts";
import { manageWriters } from "../../../server/projects/proposal-enrollment.ts";
import { configure } from "../../../server/projects/configure.ts";
import { access } from "../../../server/store/access.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { checkoutIdentity } from "../../../server/projects/checkout.ts";

const yes = () => true;
for (const direction of ["apply", "revoke"] as const) {
  test(
    "interruption during " +
      direction +
      " keeps the orphan denied until explicit reconciliation",
    (t) => {
      const { change, status, connect, directory, raw, stored } = enrollment(t);
      change("apply", ["claude"]);
      connect()(raw, yes, yes);
      const before = stored();
      assert.equal(before.copies.length, 1);
      if (direction === "revoke") {
        change("apply", ["grok"]);
        connect("grok")(raw, yes, yes);
      }
      const run = StatementSync.prototype.run;
      const mock = t.mock.method(
        StatementSync.prototype,
        "run",
        function (this: StatementSync, ...args: unknown[]) {
          const result = Reflect.apply(run, this, args);
          if (
            this.sourceSQL.startsWith(
              direction === "apply"
                ? "UPDATE roster"
                : "DELETE FROM proposal_writers",
            )
          )
            throw Error("Interrupted");
          return result;
        },
      );
      assert.throws(() => change(direction, ["grok"]), /Interrupted/);
      mock.mock.restore();
      assert.equal(readdirSync(directory).length, 1);
      assert.equal(status().state, "enrollment-incomplete");
      assert.deepEqual(status().affected, ["grok"]);
      assert.throws(() => connect("grok"));
      assert.equal(stored().writers.length, 2);
      assert.throws(() => change("apply", ["grok"]));
      assert.throws(() => change("reconcile", ["claude"]));
      const recovered = change("reconcile", ["grok"]);
      assert.equal(recovered.state, "ready");
      assert.deepEqual(recovered.affected, []);
      assert.throws(() => connect("grok"));
      assert.deepEqual(stored(), before);
    },
  );
}

test("an interrupted last revocation stays recoverable at the replaced Setup address", (t) => {
  const { home, repo, directory, builds, change, connect, raw, stored } =
    enrollment(t);
  change("apply", ["claude"]);
  const stale = connect();
  stale(raw, yes, yes);
  const before = stored();
  assert.equal(before.copies.length, 1);
  renameSync(repo.root, repo.root + "-prior");
  cpSync(repo.root + "-prior", repo.root, { recursive: true });
  const { checkoutId: setupId, repo: replacement } = checkoutIdentity(
    repo.root,
  );
  const replacementFile = join(home, replacement.project + ".sqlite");
  assert.notEqual(replacement.project, repo.project);
  const request = {
    home,
    checkout: repo.root,
    setup: repo.root,
    setupId,
    builds,
    agents: [],
  };
  const status = () =>
    manageWriters(directory, { ...request, action: "status" }, yes);
  const old = status();
  const run = StatementSync.prototype.run;
  const interrupted = t.mock.method(
    StatementSync.prototype,
    "run",
    function (this: StatementSync, ...args: unknown[]) {
      const result = Reflect.apply(run, this, args);
      if (this.sourceSQL.startsWith("DELETE FROM proposal_writers"))
        throw Error("Interrupted");
      return result;
    },
  );
  try {
    assert.throws(
      () =>
        manageWriters(
          directory,
          {
            ...request,
            action: "revoke",
            agents: ["claude"],
            expected: old.token,
          },
          yes,
        ),
      /Interrupted/,
    );
  } finally {
    interrupted.mock.restore();
  }
  assert.deepEqual(stored(), before);
  assert.equal(existsSync(replacementFile), false);
  assert.throws(() => stale(raw, yes, yes));
  assert.throws(
    () =>
      manageWriters(
        directory,
        {
          ...request,
          action: "status",
          setupId: "0".repeat(64),
        },
        yes,
      ),
    /Unknown checkout/,
  );
  const incomplete = status();
  assert.equal(incomplete.setupId, setupId);
  assert.equal(incomplete.denialOnly, true);
  assert.equal(incomplete.state, "enrollment-incomplete");
  assert.deepEqual(incomplete.active, []);
  assert.deepEqual(incomplete.affected, ["claude"]);
  for (const action of ["apply", "requalify", "revoke", "withdraw"] as const) {
    assert.throws(() =>
      manageWriters(
        directory,
        {
          ...request,
          action,
          agents: action === "withdraw" ? [] : ["claude"],
          expected: incomplete.token,
        },
        yes,
      ),
    );
  }
  const recovered = manageWriters(
    directory,
    {
      ...request,
      action: "reconcile",
      agents: ["claude"],
      expected: incomplete.token,
    },
    yes,
  );
  assert.equal(recovered.denialOnly, true);
  assert.equal(recovered.setupId, setupId);
  assert.deepEqual(recovered.affected, []);
  assert.deepEqual(stored().writers, []);
  assert.deepEqual(stored().copies, []);
  assert.equal(existsSync(replacementFile), false);
  configure(home, replacement);
  access(home, replacement.project, (s) =>
    setLearning(s, replacement.project, true),
  );
  const fresh = status();
  assert.equal(fresh.denialOnly, false);
  assert.deepEqual(fresh.active, []);
  assert.deepEqual(
    manageWriters(
      directory,
      {
        ...request,
        action: "apply",
        agents: ["claude"],
        expected: fresh.token,
      },
      yes,
    ).active,
    ["claude"],
  );
  assert.throws(() => stale(raw, yes, yes));
  connect()(raw, yes, yes);
  assert.equal(stored(replacement.project).copies.length, 1);
});

test("an occupied installation denies concurrent changes without altering grants", (t) => {
  const { directory, change, status, connect } = enrollment(t);
  change("apply", ["claude"]);
  const [file] = readdirSync(directory);
  const busy = new DatabaseSync(join(directory, file));
  try {
    busy.exec("BEGIN IMMEDIATE");
    assert.throws(() => connect(), { errcode: 5 });
  } finally {
    busy.close();
  }
  assert.deepEqual(status().active, ["claude"]);
});

test("roster permissions, corruption and replacement invalidate the connection", (t) => {
  const { directory, change, connect, raw, stored } = enrollment(t);
  change("apply", ["claude"]);
  const send = connect();
  const [name] = readdirSync(directory);
  const path = join(directory, name);
  chmodSync(path, 0o644);
  assert.throws(() => send(raw, yes, yes));
  chmodSync(path, 0o600);
  renameSync(path, path + ".old");
  copyFileSync(path + ".old", path);
  assert.throws(() => send(raw, yes, yes));
  renameSync(path + ".old", path);
  const db = new DatabaseSync(path);
  try {
    db.exec("UPDATE roster SET body='[]'");
  } finally {
    db.close();
  }
  assert.throws(() => send(raw, yes, yes));
  assert.equal(stored().installed, false);
});

test("contention drops a single submission without replaying or retiring the connection", (t) => {
  const { directory, change, connect, raw, stored } = enrollment(t);
  change("apply", ["claude"]);
  const send = connect();
  const [file] = readdirSync(directory);
  let reservations = 0;
  const reserve = () => {
    reservations++;
    return true;
  };
  const busy = new DatabaseSync(join(directory, file));
  try {
    busy.exec("BEGIN IMMEDIATE");
    send(raw, yes, reserve);
  } finally {
    busy.close();
  }
  assert.equal(reservations, 0);
  assert.equal(stored().installed, false);
  send({ ...raw, problem: "Missed the last batch" }, yes, reserve);
  assert.equal(reservations, 1);
  assert.equal(stored().copies.length, 1);
  change("revoke", ["claude"]);
  assert.throws(() => send(raw, yes, reserve), /Writer unavailable/);
  assert.equal(reservations, 1);
});

test("only recognized SQLite lock errors are transient at installation admission", (t) => {
  const { change, connect, raw, stored } = enrollment(t);
  change("apply", ["claude"]);
  const send = connect();
  for (const [code, errcode, transient] of [
    ["ERR_SQLITE_ERROR", 6, true],
    ["ERR_SQLITE_ERROR", 517, true],
    ["ERR_SQLITE_ERROR", 11, false],
    ["OTHER_ERROR", 5, false],
  ] as const) {
    let attempts = 0;
    const mock = t.mock.method(DatabaseSync.prototype, "exec", () => {
      attempts++;
      throw Object.assign(Error("Simulated"), { code, errcode });
    });
    try {
      if (transient) send(raw, yes, yes);
      else assert.throws(() => send(raw, yes, yes), /Simulated/);
      assert.equal(attempts, 1);
    } finally {
      mock.mock.restore();
    }
  }
  assert.equal(stored().installed, false);
});

test("roster requires effective EXTRA sync, fullfsync and DELETE journaling", (t) => {
  const { change, status, connect } = enrollment(t);
  change("apply", ["claude"]);
  const exec = DatabaseSync.prototype.exec;
  for (const downgrade of [
    "synchronous=FULL",
    "fullfsync=OFF",
    "journal_mode=TRUNCATE",
  ]) {
    const mock = t.mock.method(
      DatabaseSync.prototype,
      "exec",
      function (this: DatabaseSync, sql: string) {
        exec.call(this, sql);
        if (sql.includes("PRAGMA synchronous=EXTRA"))
          exec.call(this, "PRAGMA " + downgrade);
      },
    );
    try {
      assert.throws(() => status(), /Roster unavailable/);
      assert.throws(() => connect(), /Roster unavailable/);
    } finally {
      mock.mock.restore();
    }
  }
  assert.deepEqual(status().active, ["claude"]);
});

test("a vanished first-publication orphan can be reconciled only from its surviving project", (t) => {
  const {
    change,
    status,
    connect,
    directory,
    raw,
    stored,
    git,
    repo,
    root,
    home,
    builds,
    init,
  } = enrollment(t);
  change("apply", ["claude"]);
  const send = connect();
  send(raw, yes, yes);
  const before = stored();
  const next = join(root, "linked");
  git("-C", repo.root, "worktree", "add", "--detach", next);
  const run = StatementSync.prototype.run;
  const mock = t.mock.method(
    StatementSync.prototype,
    "run",
    function (this: StatementSync, ...args: unknown[]) {
      const result = Reflect.apply(run, this, args);
      if (this.sourceSQL.startsWith("UPDATE roster"))
        throw Error("Interrupted");
      return result;
    },
  );
  try {
    assert.throws(() => change("apply", ["grok"], next), /Interrupted/);
  } finally {
    mock.mock.restore();
  }
  assert.equal(stored().writers.length, 2);
  assert.throws(() => connect("grok", next));
  renameSync(next, next + "-old");
  assert.deepEqual(status().related, [next]);
  assert.deepEqual(status().missing, [next]);
  assert.deepEqual(status().affected, []);
  assert.equal(status(next).denialOnly, true);
  assert.deepEqual(status(next).affected, ["grok"]);
  assert.throws(() => change("apply", ["grok"], next));
  assert.throws(
    () => change("reconcile", ["claude"], next),
    /No matching difference/,
  );
  const other = init("unrelated");
  configure(home, other);
  access(home, other.project, (s) => setLearning(s, other.project, true));
  const request = {
    home,
    checkout: next,
    setup: other.root,
    builds,
    agents: [],
  };
  assert.throws(
    () => manageWriters(directory, { ...request, action: "status" }, yes),
    /Unknown checkout/,
  );
  assert.throws(
    () =>
      manageWriters(
        directory,
        {
          ...request,
          action: "reconcile",
          agents: ["grok"],
          expected: status(next).token,
        },
        yes,
      ),
    /Unknown checkout/,
  );
  send({ ...raw, problem: "A batch was missing" }, yes, yes);
  assert.equal(stored().copies.length, before.copies.length);
  const recovered = change("reconcile", ["grok"], next);
  assert.equal(recovered.checkout, repo.root);
  assert.equal(recovered.state, "ready");
  assert.deepEqual(stored(), before);
  assert.throws(() => connect("grok", next));
  send({ ...raw, problem: "A batch was missing" }, yes, yes);
  assert.equal(stored().copies.length, 2);
  assert.deepEqual(stored().writers, before.writers);
});
test("a restored roster cannot supply authority and can be set aside for explicit reconciliation", (t) => {
  const { directory, status, change, connect, raw, stored } = enrollment(t);
  change("apply", ["claude"]);
  const old = connect();
  old(raw, yes, yes);
  const [file] = readdirSync(directory);
  const path = join(directory, file);
  renameSync(path, path + ".prior");
  copyFileSync(path + ".prior", path);
  assert.throws(status, /Roster unavailable/);
  assert.throws(() => connect(), /Roster unavailable/);
  renameSync(path, path + ".restored");
  const missing = status();
  assert.equal(missing.state, "enrollment-incomplete");
  assert.deepEqual(missing.affected, ["claude"]);
  assert.deepEqual(missing.active, []);
  assert.equal(stored().copies.length, 1);
  assert.throws(() => change("apply", ["claude"]));
  assert.equal(change("reconcile", ["claude"]).state, "ready");
  assert.equal(stored().copies.length, 0);
  assert.deepEqual(change("apply", ["claude"]).active, ["claude"]);
  assert.throws(() => old(raw, yes, yes));
  connect()(raw, yes, yes);
  assert.equal(stored().copies.length, 1);
});
