import assert from "node:assert/strict";
import { copyFileSync, readFileSync, renameSync } from "node:fs";
import { join } from "node:path";
import { StatementSync } from "node:sqlite";
import { configure } from "../../../server/projects/configure.ts";
import {
  learningEpoch,
  setLearning,
} from "../../../server/projects/learning.ts";
import { manageWriters } from "../../../server/projects/proposal-enrollment.ts";
import { connectWriter } from "../../../server/lessons/inbox/delivery.ts";
import { storeFile } from "../../../server/store/file.ts";
import { read } from "../../../server/store/read.ts";
import test from "node:test";
import { submitProposal } from "../../../server/lessons/inbox/submit.ts";
import { setProposalWriter } from "../../../server/projects/proposal-writers.ts";
import { access } from "../../../server/store/access.ts";
import { enrollment } from "./proposal-fixture.ts";

const yes = () => true;

test("manual provider keeps its original writer and identical pending copy across enrollment changes", (t) => {
  const { host, home, origin, change, raw, status, stored, connect } =
    enrollment(t);
  assert.equal(origin.provider, "fixture");
  assert.equal(submitProposal(origin, raw, host), "accepted");
  const initial = stored();
  assert.equal(initial.copies.length, 1);
  assert.equal(status().state, "ready");
  change("apply", ["claude"]);
  connect()(raw, yes, yes);
  connect()(raw, yes, yes);
  const both = stored();
  assert.deepEqual(
    both.writers.map((w) => w.provider),
    ["fixture", "pm.local.claude"],
  );
  assert.equal(both.copies.length, 2);
  assert.deepEqual(both.copies[0], initial.copies[0]);
  access(home, origin.project, (s) =>
    setProposalWriter(
      s,
      { ...origin, agent: "grok", provider: "pm.local.grok" },
      true,
    ),
  );
  assert.equal(status().state, "enrollment-incomplete");
  assert.deepEqual(status().affected, ["grok"]);
  assert.throws(
    () => change("reconcile", ["claude"]),
    /No matching difference/,
  );
  assert.deepEqual(change("reconcile", ["grok"]).affected, []);
  assert.deepEqual(stored(), both);
  change("apply", ["grok"]);
  access(home, origin.project, (s) =>
    setProposalWriter(
      s,
      { ...origin, agent: "grok", provider: "pm.local.grok" },
      false,
    ),
  );
  assert.deepEqual(status().affected, ["grok"]);
  assert.deepEqual(status().active, ["claude", "grok"]);
  assert.deepEqual(change("reconcile", ["grok"]).active, ["claude"]);
  assert.deepEqual(stored(), both);
  change("revoke", ["claude"]);
  assert.deepEqual(stored(), initial);
});

test("a last missing checkout can only lose authority at its exact enrolled address", (t) => {
  const {
    repo,
    status,
    change,
    stored,
    connect,
    raw,
    directory,
    home,
    builds,
  } = enrollment(t);
  change("apply", ["claude"]);
  connect()(raw, yes, yes);
  assert.equal(stored().copies.length, 1);
  const displayed = status();
  renameSync(repo.root, repo.root + "-moved");
  const request = {
    home,
    checkout: repo.root,
    setup: repo.root,
    setupId: displayed.setupId,
    builds,
    agents: [],
  };
  const preview = manageWriters(
    directory,
    { ...request, action: "status" },
    yes,
  );
  assert.deepEqual(preview.missing, [repo.root]);
  assert.equal(preview.denialOnly, true);
  assert.throws(() => status(repo.root + "-absent"), /Unknown checkout/);
  assert.throws(
    () =>
      manageWriters(
        directory,
        { ...request, action: "status", setupId: "f".repeat(64) },
        yes,
      ),
    /Unknown checkout/,
  );
  const apply = (
    action: "revoke" | "apply" | "requalify" | "withdraw",
    agents: string[],
    expected = preview.token,
  ) => manageWriters(directory, { ...request, action, agents, expected }, yes);
  assert.throws(() => apply("withdraw", []), /Checkout missing/);
  assert.throws(() => apply("apply", ["grok"]), /Enrollment unavailable/);
  assert.throws(() => apply("requalify", ["claude"]), /Enrollment unavailable/);
  assert.throws(
    () => apply("revoke", ["claude"], displayed.token),
    /Stale preview/,
  );
  assert.deepEqual(apply("revoke", ["claude"]).active, []);
  assert.deepEqual(stored().writers, []);
  assert.deepEqual(stored().copies, []);
  assert.ok(status().learning);
});

test("paused surfaces name only clients affected by changed or unavailable builds", (t) => {
  const { builds, status, change } = enrollment(t);
  builds.codex = "c".repeat(64);
  change("apply", ["claude", "grok", "codex"]);
  assert.deepEqual(status().paused, []);
  builds.codex = "e".repeat(64);
  assert.deepEqual(status().paused, ["codex"]);
  delete builds.claude;
  assert.deepEqual(status().paused, ["claude", "codex"]);
  assert.deepEqual(change("requalify", ["codex"]).paused, ["claude"]);
});

test("the pm namespace permits only a matching individual provider", (t) => {
  const { origin, home, change, connect, raw, stored, status } = enrollment(t);
  change("apply", ["claude"]);
  connect()(raw, yes, yes);
  const before = stored();
  access(home, origin.project, (s) => {
    for (const [agent, provider] of [
      ["cursor", "pm.shared.cursor-grok-build"],
      ["codex", "pm.shared.codex"],
      ["claude", "pm.local.grok"],
      ["claude", "PM.LOCAL.claude"],
      ["claude", "pm.unknown.claude"],
    ]) {
      assert.throws(
        () => setProposalWriter(s, { ...origin, agent, provider }, true),
        /Approval unavailable/,
      );
    }
  });
  assert.deepEqual(stored(), before);
  access(home, origin.project, (s) =>
    s.db.exec("UPDATE proposal_writers SET provider='pm.shared.unknown'"),
  );
  assert.throws(() => status(), /Invalid writer/);
});

test("an emptied registration can move folders without withdrawing the original learning", (t) => {
  const {
    home,
    repo,
    root,
    directory,
    builds,
    change,
    connect,
    raw,
    stored,
    origin,
    host,
    git,
  } = enrollment(t);
  assert.equal(submitProposal(origin, raw, host), "accepted");
  const linked = join(root, "linked");
  git("-C", repo.root, "worktree", "add", "--detach", linked);
  change("apply", ["grok"], linked);
  const sibling = connect("grok", linked);
  sibling(raw, yes, yes);
  const before = stored();
  change("apply", ["claude"]);
  const old = connect();
  old(raw, yes, yes);
  const other = join(root, "other-data");
  configure(other, repo);
  access(other, repo.project, (s) => setLearning(s, repo.project, true));
  const request = { home: other, checkout: repo.root, builds, agents: [] };
  const preview = () =>
    manageWriters(directory, { ...request, action: "status" }, yes);
  assert.throws(preview, /Ambiguous/);
  change("revoke", ["claude"]);
  assert.deepEqual(stored(), before);
  assert.deepEqual(preview().active, []);
  const next = manageWriters(
    directory,
    {
      ...request,
      action: "apply",
      agents: ["claude"],
      expected: preview().token,
    },
    yes,
  );
  assert.deepEqual(next.active, ["claude"]);
  assert.throws(() => old(raw, yes, yes));
  connectWriter(directory, repo.root, "claude", builds.claude)(raw, yes, yes);
  assert.equal(
    read(
      other,
      repo.project,
      (s) =>
        s.db.prepare("SELECT COUNT(*) AS count FROM lesson_pending").get()
          ?.count,
    ),
    1,
  );
  assert.equal(
    read(home, repo.project, (s) => learningEpoch(s, repo.project)),
    origin.epoch,
  );
  assert.deepEqual(stored(), before);
  sibling({ ...raw, problem: "Missed another batch" }, yes, yes);
  assert.equal(stored().copies.length, before.copies.length + 1);
  assert.deepEqual(stored().writers, before.writers);
});

test("a restored store allows roster-only revocation without inheriting or deleting its rows", (t) => {
  const {
    home,
    repo,
    change,
    connect,
    raw,
    stored,
    status,
    origin,
    host,
    manage,
  } = enrollment(t);
  assert.equal(submitProposal(origin, raw, host), "accepted");
  const manual = stored();
  change("apply", ["claude", "grok"]);
  const old = connect();
  old(raw, yes, yes);
  connect("grok")(raw, yes, yes);
  const before = stored();
  const { file } = storeFile(home, repo.project, false);
  const preview = status();
  renameSync(file, file + ".backup");
  copyFileSync(file + ".backup", file);
  const replacement = readFileSync(file);
  assert.throws(() => old(raw, yes, yes));
  assert.throws(() => connect());
  assert.equal(status().state, "store-changed");
  assert.deepEqual(status().affected, ["claude", "grok"]);
  assert.equal(status().denialOnly, true);
  assert.throws(
    () => manage("revoke", ["claude"], repo.root, preview.token),
    /Stale preview/,
  );
  assert.throws(() => change("withdraw"), /Enrollment unavailable/);
  assert.deepEqual(change("revoke", ["claude"]).active, ["grok"]);
  assert.deepEqual(readFileSync(file), replacement);
  assert.throws(() => connect("grok"));
  const denied = change("revoke", ["grok"]);
  assert.equal(denied.state, "enrollment-incomplete");
  assert.deepEqual(denied.affected, ["claude", "grok"]);
  assert.deepEqual(readFileSync(file), replacement);
  assert.deepEqual(stored(), before);
  assert.throws(() => change("apply", ["claude"]));
  // An interrupted deletion after the restored store's approvals have
  // been denied still needs the last registered address for recovery.
  renameSync(repo.root, repo.root + "-old");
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
    assert.throws(() => change("reconcile", ["claude", "grok"]), /Interrupted/);
  } finally {
    interrupted.mock.restore();
  }
  assert.equal(status().state, "enrollment-incomplete");
  assert.deepEqual(status().affected, ["claude", "grok"]);
  assert.deepEqual(change("reconcile", ["claude", "grok"]).affected, []);
  assert.deepEqual(stored(), manual);
  renameSync(repo.root + "-old", repo.root);
  change("apply", ["claude"]);
  assert.throws(() => old(raw, yes, yes));
  connect()(raw, yes, yes);
  assert.equal(stored().copies.length, 2);
});
test("only the same checkout can revoke a missing saved folder and cannot transfer approval", (t) => {
  const { home, repo, directory, root, change, builds, connect, raw, stored } =
    enrollment(t);
  change("apply", ["claude", "grok"]);
  const old = connect();
  old(raw, yes, yes);
  const initial = stored();
  const other = join(root, "new-store"),
    moved = join(root, "moved-store");
  configure(other, repo);
  access(other, repo.project, (s) => setLearning(s, repo.project, true));
  const file = join(other, repo.project + ".sqlite"),
    untouched = readFileSync(file);
  const request = { home: other, checkout: repo.root, builds };
  const preview = () =>
    manageWriters(directory, { ...request, action: "status", agents: [] }, yes);
  const revoke = (expected: string, agent: string) =>
    manageWriters(
      directory,
      { ...request, action: "revoke", agents: [agent], expected },
      yes,
    );
  assert.throws(preview, /Ambiguous destination/);
  renameSync(home, moved);
  const view = preview();
  assert.equal(view.state, "store-changed");
  assert.equal(view.denialOnly, true);
  assert.deepEqual(view.active, ["claude", "grok"]);
  assert.throws(
    () =>
      manageWriters(
        directory,
        {
          ...request,
          action: "apply",
          agents: ["claude"],
          expected: view.token,
        },
        yes,
      ),
    /Ambiguous destination/,
  );
  assert.throws(() => revoke("0".repeat(64), "claude"), /Stale preview/);
  assert.throws(
    () =>
      manageWriters(
        directory,
        { ...request, action: "status", agents: [], setupId: "0".repeat(64) },
        yes,
      ),
    /Ambiguous destination/,
  );
  renameSync(moved, home);
  assert.throws(() => revoke(view.token, "claude"), /Ambiguous destination/);
  assert.deepEqual(stored(), initial);
  renameSync(home, moved);
  const partial = revoke(preview().token, "claude");
  assert.deepEqual(partial.active, ["grok"]);
  assert.throws(() => revoke(view.token, "grok"), /Stale preview/);
  const fresh = revoke(partial.token, "grok");
  assert.deepEqual(fresh.active, []);
  assert.deepEqual(readFileSync(file), untouched);
  assert.throws(() => connect(), /Writer unavailable/);
  renameSync(moved, home);
  assert.deepEqual(stored(), initial);
  manageWriters(
    directory,
    { ...request, action: "apply", agents: ["claude"], expected: fresh.token },
    yes,
  );
  assert.throws(() => old(raw, yes, yes));
  connect()(raw, yes, yes);
  assert.deepEqual(stored(), initial);
});
