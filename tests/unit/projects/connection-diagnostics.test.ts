import assert from "node:assert/strict";
import { readFileSync, readdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { checkoutIdentity } from "../../../server/projects/checkout.ts";
import { connectionDiagnostics } from "../../../server/projects/connection-diagnostics.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { access } from "../../../server/store/access.ts";
import { initializeDrafts } from "../../../server/store/drafts.ts";
import { DatabaseSync } from "node:sqlite";
import { staging } from "../lessons/desktop/fixture.ts";

function request(f: ReturnType<typeof staging>, checkout = f.repo.root) {
  const { checkoutId, revisionId } = checkoutIdentity(checkout);
  return {
    home: f.home,
    checkout,
    checkoutId,
    revisionId,
    builds: f.builds,
    desktop: f.subject.build,
  };
}

test("missing sources remain absent and a missing store fails closed", (t) => {
  const f = staging(t);
  const data = request(f);
  const read = () => connectionDiagnostics(f.directory, data);
  const before = readdirSync(f.directory);
  for (const row of read())
    assert.deepEqual(row, {
      route: row.route,
      registration: "unknown",
      authority: "unknown",
      reachability: "unknown",
      delivery: "unknown",
      pending: "unknown",
    });
  assert.deepEqual(readdirSync(f.directory), before);
  for (const extra of [
    { checkoutId: "a".repeat(64) },
    { revisionId: "b".repeat(64) },
    { action: "enable" },
    { builds: { cursor: f.subject.build } },
  ]) {
    assert.throws(() =>
      connectionDiagnostics(f.directory, { ...data, ...extra }),
    );
  }
  const store = join(f.home, f.repo.project + ".sqlite");
  const movedStore = join(f.root, "moved.sqlite");
  renameSync(store, movedStore);
  const savedBefore = readdirSync(f.home);
  assert.throws(read, { code: "ENOENT", path: store });
  assert.deepEqual(readdirSync(f.home), savedBefore);
  assert.deepEqual(readdirSync(f.directory), before);
  renameSync(movedStore, store);

  renameSync(f.home, join(f.root, "moved"));
  assert.throws(read);
  assert.deepEqual(readdirSync(f.directory), before);
});

test("scope the result to one worktree and never assume which build submitted a draft", (t) => {
  const f = staging(t);
  const sibling = join(f.root, "sibling");
  f.git("-C", f.repo.root, "worktree", "add", "-q", "--detach", sibling);
  f.change("apply", ["claude"]);
  f.decide("enable");
  f.sender()();
  const rows = connectionDiagnostics(f.directory, request(f), f.clock);
  assert.deepEqual(
    rows.map((r) => r.route),
    ["claude", "codex", "grok", "codex-desktop"],
  );
  assert.deepEqual(rows[0], {
    route: "claude",
    registration: "unknown",
    authority: "approved",
    reachability: "unknown",
    delivery: "unconfirmed",
    pending: "none",
  });
  assert.deepEqual(rows[3], {
    ...rows[0],
    route: "codex-desktop",
    pending: "present",
  });
  for (const row of connectionDiagnostics(
    f.directory,
    request(f, sibling),
    f.clock,
  ))
    assert.deepEqual(row, {
      ...rows[0],
      route: row.route,
      authority: "unapproved",
    });
  f.change("apply", ["claude"], sibling);
  f.decide("enable", { ...f.subject, checkout: sibling });
  f.connect()(
    f.raw,
    () => true,
    () => true,
  );
  f.time.now = Date.now();
  const current = connectionDiagnostics(f.directory, request(f), f.clock);
  const other = connectionDiagnostics(
    f.directory,
    request(f, sibling),
    f.clock,
  );
  for (const i of [0, 3]) {
    assert.deepEqual(current[i], { ...rows[i], pending: "present" });
    assert.deepEqual(other[i], { ...rows[i], pending: "none" });
  }
  const renewed = connectionDiagnostics(
    f.directory,
    {
      ...request(f),
      desktop: "e".repeat(64),
      builds: { claude: "e".repeat(64) },
    },
    f.clock,
  );
  assert.equal(renewed[0].authority, "renew");
  assert.equal(renewed[3].authority, "renew");
  assert.equal(renewed[3].delivery, "unconfirmed");
});

test("grants from an earlier learning period are unknown and untouched", (t) => {
  const f = staging(t);
  f.change("apply", ["claude"]);
  f.decide("enable");
  assert.equal(f.stored().installed, false);
  const data = request(f);
  const read = () => connectionDiagnostics(f.directory, data, f.clock);
  const current = read();
  assert.equal(current[0].authority, "approved");
  assert.equal(current[3].authority, "approved");

  const bytes = () =>
    [f.directory, join(f.directory, "Unassigned")].flatMap((dir) =>
      readdirSync(dir, { withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => [e.name, readFileSync(join(dir, e.name))]),
    );
  const before = bytes();
  assert.equal(before.length, 2);
  access(f.home, f.repo.project, (s) => {
    setLearning(s, f.repo.project, false);
    setLearning(s, f.repo.project, true);
  });

  const rows = read();
  for (const row of [rows[0], rows[3]]) {
    assert.equal(row.authority, "unknown", row.route);
    assert.equal(row.pending, "unknown", row.route);
  }
  assert.deepEqual(bytes(), before);
});

test("pending drafts in a sibling stay there when both grants are current", (t) => {
  const f = staging(t);
  const other = join(f.root, "other");
  f.git("-C", f.repo.root, "worktree", "add", "-q", "--detach", other);
  for (const checkout of [f.repo.root, other]) {
    f.change("apply", ["claude"], checkout);
    f.decide("enable", { ...f.subject, checkout });
  }
  f.sender()(f.card, other);
  f.connect("claude", other)(
    f.raw,
    () => true,
    () => true,
  );
  f.time.now = Date.now();
  const local = connectionDiagnostics(f.directory, request(f), f.clock);
  const sibling = connectionDiagnostics(
    f.directory,
    request(f, other),
    f.clock,
  );
  for (const i of [0, 3]) {
    assert.equal(sibling[i].authority, "approved");
    assert.equal(sibling[i].pending, "present");
    assert.deepEqual(local[i], { ...sibling[i], pending: "none" });
  }
});

function storageBytes(f: ReturnType<typeof staging>) {
  return [f.directory, join(f.directory, "Unassigned"), f.home].flatMap((dir) =>
    readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile())
      .map((e) => [e.name, readFileSync(join(dir, e.name))]),
  );
}

test("expired queue entries and prunable handoffs are invisible and untouched", (t) => {
  const f = staging(t);
  f.change("apply", ["claude"]);
  f.decide("enable");
  f.sender()();
  assert.equal(f.inspect().rows.length, 1);
  const db = new DatabaseSync(join(f.home, f.repo.project + ".sqlite"));
  try {
    initializeDrafts(db);
    db.exec(
      "INSERT INTO handoff_drafts VALUES ('id','tree','root','task','checkpoint',1,'writer','agent','stamp','revision',1,'private note')",
    );
  } finally {
    db.close();
  }
  const before = storageBytes(f);
  assert.equal(before.length, 3);
  f.time.now += 31 * 86400000;
  const rows = connectionDiagnostics(f.directory, request(f), f.clock);
  assert.equal(rows[3].pending, "none");
  assert.deepEqual(storageBytes(f), before);
  assert.equal(f.inspect().rows.length, 1);
});

test("terminal drafts expire only in the view and cannot confirm a renewed build", (t) => {
  const f = staging(t);
  f.change("apply", ["claude"]);
  f.connect()(
    f.raw,
    () => true,
    () => true,
  );
  assert.equal(f.stored().copies.length, 1);
  f.builds.claude = "c".repeat(64);
  f.change("requalify", ["claude"]);
  f.decide("enable");
  const read = () => connectionDiagnostics(f.directory, request(f), f.clock)[0];
  f.time.now = Date.now();
  assert.equal(read().authority, "approved");
  assert.equal(read().pending, "present");
  assert.equal(read().delivery, "unconfirmed");
  f.time.now += 31 * 86400000;
  const before = storageBytes(f);
  assert.equal(before.length, 3);
  assert.equal(read().pending, "none");
  assert.deepEqual(storageBytes(f), before);
  assert.equal(f.stored().copies.length, 1);
});
