import assert from "node:assert/strict";
import {
  cpSync,
  existsSync,
  readFileSync,
  readdirSync,
  renameSync,
} from "node:fs";
import { checkoutIdentity } from "../../../server/projects/checkout.ts";
import { join } from "node:path";
import test from "node:test";
import { manageWriters } from "../../../server/projects/proposal-enrollment.ts";
import { configure, disable } from "../../../server/projects/configure.ts";
import {
  learningEpoch,
  setLearning,
} from "../../../server/projects/learning.ts";
import { read } from "../../../server/store/read.ts";
import { access } from "../../../server/store/access.ts";
import { enrollment } from "./proposal-fixture.ts";

const yes = () => true;
test("a preview cannot grant access or be replayed across selections or changes", (t) => {
  const {
    directory,
    repo,
    home,
    root,
    manage,
    status,
    change,
    builds,
    connect,
    stored,
  } = enrollment(t);
  const { token, active } = status();
  assert.deepEqual(active, []);
  assert.deepEqual(readdirSync(directory), []);
  assert.throws(() => connect());
  assert.throws(() => manage("apply", ["claude"]));
  const request = {
    action: "apply" as const,
    home,
    checkout: repo.root,
    agents: ["claude"],
    builds,
    expected: token,
  };
  assert.throws(() => manageWriters(directory, request, () => false));
  const other = join(root, "other");
  configure(other, repo);
  access(other, repo.project, (s) => setLearning(s, repo.project, true));
  assert.throws(
    () => manageWriters(directory, { ...request, home: other }, yes),
    /Stale preview/,
  );
  assert.throws(() => manage("apply", ["claude", "claude"], repo.root, token));
  assert.throws(() => manage("apply", ["unknown"], repo.root, token));
  assert.deepEqual(change("apply", ["claude"]).active, ["claude"]);
  assert.throws(
    () => manage("apply", ["grok"], repo.root, token),
    /Stale preview/,
  );
  assert.throws(
    () => manageWriters(directory, { ...request, home: other }, yes),
    /Ambiguous/,
  );
  assert.equal(stored().installed, false);
});

test("a vanished worktree blocks first use until explicitly revoked without migration", (t) => {
  const { git, root, repo, change, connect, raw, status, stored } =
    enrollment(t);
  const next = join(root, "other");
  git("-C", repo.root, "worktree", "add", "--detach", next);
  change("apply", ["claude"]);
  change("apply", ["grok"], next);
  const send = connect();
  renameSync(next, next + "-old");
  assert.deepEqual(status().missing, [next]);
  assert.deepEqual(status().related, [next]);
  assert.throws(() => change("withdraw", [], next), /Checkout missing/);
  let reservations = 0;
  send(raw, yes, () => {
    reservations++;
    return true;
  });
  assert.equal(reservations, 0);
  assert.equal(stored().installed, false);
  assert.deepEqual(change("revoke", ["grok"], next).active, []);
  assert.deepEqual(status().missing, []);
  assert.equal(stored().installed, false);
  send(raw, yes, yes);
  assert.equal(stored().copies.length, 1);
  assert.deepEqual(
    stored().writers.map((w) => w.root),
    [repo.root],
  );
});

test("requalification updates the approved build only and never rotates a writer", (t) => {
  const { status, manage, change, connect, builds, raw, stored, repo } =
    enrollment(t);
  change("apply", ["claude"]);
  const send = connect();
  send(raw, yes, yes);
  const before = stored();
  assert.equal(before.copies.length, 1);
  const { token } = status();
  builds.claude = "c".repeat(64);
  assert.equal(status().state, "client-changed");
  assert.throws(() => connect());
  assert.throws(
    () => manage("requalify", ["claude"], repo.root, token),
    /Stale/,
  );
  assert.throws(() => change("requalify", ["grok"]));
  assert.throws(() => change("apply", ["claude"]));
  assert.equal(change("requalify", ["claude"]).state, "ready");
  assert.throws(() => send(raw, yes, yes));
  connect()(raw, yes, yes);
  change("apply", ["claude"]);
  assert.deepEqual(stored(), before);
  change("apply", ["grok"]);
  assert.deepEqual(stored().writers[0], before.writers[0]);
  assert.deepEqual(stored().copies, before.copies);
});

test("combined routes are refused even with individual client approvals", (t) => {
  const { builds, status, change, connect, raw, stored } = enrollment(t);
  for (const name of ["cursor", "grok-build", "codex-desktop"]) {
    builds[name] = "d".repeat(64);
    assert.throws(() => status(), /Unsupported route/);
    assert.throws(() => connect(name), /Writer unavailable/);
    delete builds[name];
  }
  change("apply", ["claude", "grok"]);
  for (const route of ["cursor-or-grok-build", "codex-cli-or-desktop"]) {
    assert.throws(() => change("apply", [route]), /Invalid clients/);
    builds[route] = "f".repeat(64);
    assert.throws(() => status(), /Unsupported route/);
    assert.throws(() => connect(route), /Writer unavailable/);
    delete builds[route];
  }
  connect("claude")(raw, yes, yes);
  const submit = connect("grok");
  submit(raw, yes, yes);
  submit(raw, yes, yes);
  const before = stored();
  assert.deepEqual(
    before.writers.map((w) => w.provider),
    ["pm.local.claude", "pm.local.grok"],
  );
  assert.equal(before.copies.length, 2);
  assert.deepEqual(change("revoke", ["grok"]).active, ["claude"]);
  assert.throws(() => submit(raw, yes, yes));
  assert.deepEqual(stored().copies, [before.copies[0]]);
  assert.deepEqual(stored().writers, [before.writers[0]]);
  change("apply", ["grok"]);
  assert.throws(() => submit(raw, yes, yes));
  connect("grok")(raw, yes, yes);
  assert.equal(stored().copies.length, 2);
});

test("withdrawal clears every related writer and renewal never restores approval", (t) => {
  const { change, connect, raw, stored, git, root, repo, status } =
    enrollment(t);
  const next = join(root, "linked");
  git("-C", repo.root, "worktree", "add", "--detach", next);
  change("apply", ["claude"]);
  change("apply", ["grok"], next);
  const first = connect(),
    second = connect("grok", next);
  first(raw, yes, yes);
  second(raw, yes, yes);
  assert.equal(stored().copies.length, 2);
  assert.deepEqual(status().related, [next]);
  assert.equal(change("withdraw").state, "learning-off");
  assert.deepEqual(stored().writers, []);
  assert.deepEqual(stored().copies, []);
  assert.deepEqual(change("enable").active, []);
  assert.throws(() => connect("grok", next));
  change("apply", ["claude"]);
  assert.throws(() => first(raw, yes, yes));
  assert.throws(() => second(raw, yes, yes));
  connect()(raw, yes, yes);
  assert.equal(stored().copies.length, 1);
});

test("a new checkout at the same Setup path may revoke the old permission before enrolling", (t) => {
  const { home, directory, repo, builds, change, connect, raw, stored } =
    enrollment(t);
  const first = change("apply", ["claude"]);
  const stale = connect();
  stale(raw, yes, yes);
  assert.equal(stored().copies.length, 1);
  renameSync(repo.root, repo.root + "-prior");
  cpSync(repo.root + "-prior", repo.root, { recursive: true });
  const { checkoutId: setupId, repo: replacement } = checkoutIdentity(
    repo.root,
  );
  assert.notEqual(replacement.project, repo.project);
  const replacementFile = join(home, replacement.project + ".sqlite");
  assert.equal(existsSync(replacementFile), false);
  assert.notEqual(setupId, first.setupId);
  const request = {
    home,
    checkout: repo.root,
    setup: repo.root,
    setupId,
    builds,
    agents: [],
  };
  assert.throws(
    () =>
      manageWriters(
        directory,
        { ...request, setupId: "0".repeat(64), action: "status" },
        yes,
      ),
    /Unknown checkout/,
  );
  const old = manageWriters(directory, { ...request, action: "status" }, yes);
  assert.equal(old.setupId, setupId);
  assert.equal(old.denialOnly, true);
  assert.deepEqual(old.active, ["claude"]);
  const expected = old.token;
  assert.throws(
    () =>
      manageWriters(
        directory,
        { ...request, action: "apply", agents: ["grok"], expected },
        yes,
      ),
    /Enrollment unavailable/,
  );
  assert.throws(
    () =>
      manageWriters(
        directory,
        { ...request, action: "withdraw", expected },
        yes,
      ),
    /Checkout missing/,
  );
  const cleared = manageWriters(
    directory,
    { ...request, action: "revoke", agents: ["claude"], expected },
    yes,
  );
  assert.equal(cleared.denialOnly, true);
  assert.equal(cleared.setupId, setupId);
  assert.deepEqual(cleared.active, []);
  assert.deepEqual(stored().writers, []);
  assert.deepEqual(stored().copies, []);
  assert.equal(existsSync(replacementFile), false);
  assert.throws(() => stale(raw, yes, yes));
  configure(home, replacement);
  access(home, replacement.project, (s) =>
    setLearning(s, replacement.project, true),
  );
  const fresh = manageWriters(directory, { ...request, action: "status" }, yes);
  assert.equal(fresh.denialOnly, false);
  assert.deepEqual(fresh.active, []);
  const next = manageWriters(
    directory,
    {
      ...request,
      action: "apply",
      agents: ["claude"],
      expected: fresh.token,
    },
    yes,
  );
  assert.deepEqual(next.active, ["claude"]);
  assert.throws(() => stale(raw, yes, yes));
  connect()(raw, yes, yes);
  assert.equal(stored(replacement.project).copies.length, 1);
  assert.deepEqual(stored().copies, []);
});

test("a replaced Setup checkout can retire approvals from an obsolete learning period", (t) => {
  const { home, directory, repo, builds, change, connect, raw, stored } =
    enrollment(t);
  change("apply", ["claude", "grok"]);
  const stale = connect();
  stale(raw, yes, yes);
  assert.equal(stored().copies.length, 1);
  const epoch = access(home, repo.project, (s) => {
    setLearning(s, repo.project, false);
    setLearning(s, repo.project, true);
    s.db.exec("INSERT INTO deliveries VALUES('sentinel',1)");
    return learningEpoch(s, repo.project);
  });
  const oldFile = join(home, repo.project + ".sqlite");
  const original = readFileSync(oldFile);
  renameSync(repo.root, repo.root + "-prior");
  cpSync(repo.root + "-prior", repo.root, { recursive: true });
  const { checkoutId: setupId, repo: replacement } = checkoutIdentity(
    repo.root,
  );
  configure(home, replacement);
  const replacementFile = join(home, replacement.project + ".sqlite");
  const nextStore = readFileSync(replacementFile);
  const request = {
    home,
    checkout: repo.root,
    setup: repo.root,
    setupId,
    builds,
    agents: [],
  };
  const preview = () =>
    manageWriters(directory, { ...request, action: "status" }, yes);
  const old = preview();
  assert.equal(old.state, "learning-changed");
  assert.equal(old.denialOnly, true);
  assert.deepEqual(old.active, ["claude", "grok"]);
  assert.deepEqual(old.affected, []);
  for (const action of ["apply", "requalify", "reconcile", "withdraw"] as const)
    assert.throws(
      () =>
        manageWriters(
          directory,
          {
            ...request,
            action,
            agents: action === "withdraw" ? [] : ["claude"],
            expected: old.token,
          },
          yes,
        ),
      /Enrollment unavailable/,
    );
  const revoke = (agents: string[], expected: string) =>
    manageWriters(
      directory,
      { ...request, action: "revoke", agents, expected },
      yes,
    );
  const partial = revoke(["claude"], old.token);
  assert.deepEqual(partial.active, ["grok"]);
  const cleared = revoke(["grok"], partial.token);
  assert.deepEqual(cleared.active, []);
  assert.equal(cleared.denialOnly, true);
  assert.equal(cleared.setupId, setupId);
  assert.deepEqual(readFileSync(oldFile), original);
  assert.deepEqual(readFileSync(replacementFile), nextStore);
  assert.equal(
    read(home, repo.project, (s) => learningEpoch(s, repo.project)),
    epoch,
  );
  assert.throws(() => stale(raw, yes, yes));
  const fresh = preview();
  assert.equal(fresh.state, "learning-off");
  assert.equal(fresh.denialOnly, false);
  assert.throws(
    () =>
      manageWriters(
        directory,
        {
          ...request,
          action: "apply",
          agents: ["claude"],
          expected: fresh.token,
        },
        yes,
      ),
    /Learning off/,
  );
  const enabled = manageWriters(
    directory,
    { ...request, action: "enable", expected: fresh.token },
    yes,
  );
  assert.deepEqual(enabled.active, []);
  assert.deepEqual(
    manageWriters(
      directory,
      {
        ...request,
        action: "apply",
        agents: ["claude"],
        expected: enabled.token,
      },
      yes,
    ).active,
    ["claude"],
  );
  assert.throws(() => stale(raw, yes, yes));
  connect()(raw, yes, yes);
  assert.equal(stored(replacement.project).copies.length, 1);
  assert.deepEqual(readFileSync(oldFile), original);
});

test("a completed empty registration releases a replaced Setup address after disable", (t) => {
  const { home, repo, change, status, connect, raw } = enrollment(t);
  change("apply", ["claude"]);
  connect()(raw, yes, yes);
  assert.deepEqual(change("revoke", ["claude"]).active, []);
  access(home, repo.project, disable);
  renameSync(repo.root, repo.root + "-prior");
  cpSync(repo.root + "-prior", repo.root, { recursive: true });
  const { repo: replacement } = checkoutIdentity(repo.root);
  assert.notEqual(replacement.project, repo.project);
  configure(home, replacement);
  const fresh = status();
  assert.equal(fresh.denialOnly, false);
  assert.equal(fresh.state, "learning-off");
  assert.deepEqual(fresh.active, []);
});

test("a related checkout reused by another project cannot redirect the original panel", (t) => {
  const {
    home,
    directory,
    repo,
    root,
    git,
    change,
    connect,
    raw,
    builds,
    status,
    init,
    stored,
  } = enrollment(t);
  const next = join(root, "linked");
  git("-C", repo.root, "worktree", "add", "--detach", next);
  change("apply", ["claude"]);
  change("apply", ["grok"], next);
  connect()(raw, yes, yes);
  connect("grok", next)(raw, yes, yes);
  const original = stored();
  const { setupId } = status();
  renameSync(next, next + "-old");
  const replacement = init("linked");
  configure(home, replacement);
  const epoch = access(home, replacement.project, (s) => {
    setLearning(s, replacement.project, true);
    return learningEpoch(s, replacement.project);
  });
  const request = {
    home,
    checkout: next,
    setup: repo.root,
    setupId,
    builds,
    agents: [],
  };
  const preview = () =>
    manageWriters(directory, { ...request, action: "status" }, yes);
  const revoke = manageWriters(
    directory,
    {
      ...request,
      action: "revoke",
      agents: ["grok"],
      expected: preview().token,
    },
    yes,
  );
  assert.equal(revoke.checkout, next);
  assert.equal(revoke.setupId, setupId);
  assert.equal(revoke.denialOnly, true);
  assert.deepEqual(revoke.active, []);
  assert.deepEqual(stored().copies, [original.copies[0]]);
  assert.deepEqual(stored().writers, [original.writers[0]]);
  assert.throws(
    () =>
      manageWriters(
        directory,
        { ...request, action: "withdraw", expected: revoke.token },
        yes,
      ),
    /Checkout missing/,
  );
  assert.equal(
    read(home, replacement.project, (s) =>
      learningEpoch(s, replacement.project),
    ),
    epoch,
  );
  const explicit = { home, checkout: next, setup: next, builds, agents: [] };
  const selected = manageWriters(
    directory,
    { ...explicit, action: "status" },
    yes,
  );
  assert.notEqual(selected.setupId, setupId);
  assert.equal(selected.denialOnly, false);
  assert.equal(
    manageWriters(
      directory,
      {
        ...explicit,
        action: "apply",
        agents: ["grok"],
        expected: selected.token,
      },
      yes,
    ).active[0],
    "grok",
  );
  assert.ok(status().learning);
});
for (const renew of [false, true])
  test(
    "revoke an obsolete live approval with learning " +
      (renew ? "restarted" : "off"),
    (t) => {
      const {
        home,
        root,
        repo,
        status,
        change,
        connect,
        raw,
        directory,
        builds,
      } = enrollment(t);
      change("apply", ["claude"]);
      const old = connect();
      old(raw, yes, yes);
      const epoch = access(home, repo.project, (s) => {
        setLearning(s, repo.project, false);
        if (renew) setLearning(s, repo.project, true);
        return learningEpoch(s, repo.project);
      });
      const before = readFileSync(join(home, repo.project + ".sqlite"));
      const view = status();
      assert.equal(view.state, "learning-changed");
      assert.equal(view.learning, renew);
      assert.deepEqual(view.active, ["claude"]);
      assert.equal(view.denialOnly, true);
      // A refusal after the private epoch check is deliberately silent.
      let reservations = 0;
      old(raw, yes, () => {
        reservations++;
        return true;
      });
      assert.equal(reservations, 0);
      assert.deepEqual(
        readFileSync(join(home, repo.project + ".sqlite")),
        before,
      );
      const after = change("revoke", ["claude"]);
      assert.deepEqual(after.active, []);
      assert.equal(after.learning, renew);
      assert.deepEqual(
        readFileSync(join(home, repo.project + ".sqlite")),
        before,
      );
      assert.equal(
        read(home, repo.project, (s) => learningEpoch(s, repo.project)),
        epoch,
      );
      const other = join(root, "other");
      configure(other, repo);
      access(other, repo.project, (s) => setLearning(s, repo.project, true));
      const request = { home: other, checkout: repo.root, builds };
      const preview = manageWriters(
        directory,
        { ...request, action: "status", agents: [] },
        yes,
      );
      assert.deepEqual(preview.active, []);
      const fresh = manageWriters(
        directory,
        {
          ...request,
          action: "apply",
          agents: ["claude"],
          expected: preview.token,
        },
        yes,
      );
      assert.deepEqual(fresh.active, ["claude"]);
      assert.throws(() => old(raw, yes, yes));
      connect()(raw, yes, yes);
    },
  );
