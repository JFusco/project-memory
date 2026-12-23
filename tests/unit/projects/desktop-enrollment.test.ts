import assert from "node:assert/strict";
import { copyFileSync, readFileSync, readdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { storeFile } from "../../../server/store/file.ts";
import { withQueue } from "../../../server/store/desktop-queue.ts";
import { staging } from "../lessons/desktop/fixture.ts";

test("approval is bound to the preview and a specific checkout and build", (t) => {
  const { run, subject, preview, decide, git, repo, inspect } = staging(t);
  const old = preview();
  assert.equal(old.state, "off");
  const enable = { action: "enable", expected: old.token, ...subject };
  for (const override of [
    { checkoutId: "0".repeat(64) },
    { expected: undefined },
    { build: "b".repeat(64) },
    { claim: true },
    { checkout: repo.root + "/.." },
    { build: "x" },
    { home: undefined },
    { stamp: "fake" },
  ])
    assert.throws(() => run({ ...enable, ...override }));
  assert.throws(() => run(enable, () => false), /closed/);
  git("-C", repo.root, "commit", "--allow-empty", "-qm", "advance");
  assert.throws(() => run(enable), /Stale/);
  assert.equal(inspect().grants.length, 0);
  assert.equal(decide("enable").state, "enabled");
  assert.throws(() => run(enable), /Stale/);
  assert.throws(() => decide("enable"), /unavailable/);
  assert.equal(inspect().grants.length, 1);
});

test("requalifying a signed build preserves drafts and rate history without promoting earlier helpers", (t) => {
  const {
    directory,
    change,
    decide,
    subject,
    preview,
    inspect,
    sender,
    card,
    time,
  } = staging(t);
  change("apply", ["claude", "grok"]);
  const cli = join(directory, readdirSync(directory)[0]);
  const bytes = readFileSync(cli);
  decide("enable");
  const send = sender();
  send();
  const [first] = inspect().rows;
  withQueue(directory, {}, ({ db }) =>
    db.exec(`UPDATE desktop_drafts SET state='dismissed',
    version=NULL,operation=NULL,symptom=NULL,problem=NULL,fix=NULL,"check"=NULL,revision=NULL`),
  );
  time.now += 100;
  send({ ...card, problem: "Only the first batch appeared after sorting" });
  const next = { ...subject, build: "a".repeat(64) };
  const other = { ...card, fix: "Request the content of each remaining batch" };
  const before = inspect();
  assert.deepEqual(
    { ...before.rows[0] },
    {
      ...first,
      state: "dismissed",
      version: null,
      operation: null,
      symptom: null,
      problem: null,
      fix: null,
      check: null,
      revision: null,
    },
  );
  assert.equal(before.rows[1].state, "draft");
  assert.equal(before.rows[1].created, time.now);
  assert.deepEqual(
    before.rate.map((r) => r.at),
    [first.created, time.now],
  );
  time.now += 500;
  const nextEarly = sender(next.build);
  assert.equal(preview(next).state, "requalify");
  assert.equal(decide("requalify", next).state, "enabled");
  send(other);
  nextEarly(other);
  const after = inspect();
  assert.deepEqual(after.rows, before.rows);
  assert.deepEqual(after.rate, before.rate);
  assert.equal(after.grants[0].stamp, before.grants[0].stamp);
  const renewed = sender(next.build);
  renewed();
  assert.deepEqual(inspect().rows, before.rows);
  assert.deepEqual(
    inspect().rate.map((r) => r.at),
    [...before.rate.map((r) => r.at), time.now],
  );
  renewed(other);
  assert.equal(inspect().rows.length, 3);
  time.now += 3600000;
  decide("requalify", subject);
  const third = {
    ...card,
    problem: "A batch was skipped after sorting the rows",
  };
  send(third);
  assert.equal(inspect().rows.length, 3);
  sender()(third);
  assert.equal(inspect().rows.length, 4);
  decide("revoke", {}, String(before.grants[0].stamp));
  assert.deepEqual(inspect(), { grants: [], rows: [], rate: [] });
  assert.deepEqual(readFileSync(cli), bytes);
});

for (const reason of ["replaced store", "missing checkout", "new epoch"]) {
  test(
    reason +
      " cannot inherit approval and can be retired without selecting the old project",
    (t) => {
      const { repo, home, change, decide, inspect, preview, sender, card } =
        staging(t);
      const { stamp } = decide("enable").entries[0];
      const send = sender();
      send();
      if (reason === "replaced store") {
        const { file } = storeFile(home, repo.project, false);
        renameSync(file, file + "-held");
        copyFileSync(file + "-held", file);
      } else if (reason === "missing checkout")
        renameSync(repo.root, repo.root + "-old");
      else {
        change("withdraw");
        change("enable");
      }
      assert.equal(
        preview().state,
        reason === "missing checkout" ? "unavailable" : "stale",
      );
      const other = { ...card, problem: "Only the second batch was returned" };
      send(other);
      sender()(other);
      assert.equal(inspect().rows.length, 1);
      assert.equal(decide("revoke", {}, stamp).entries.length, 0);
      assert.deepEqual(inspect(), { grants: [], rows: [], rate: [] });
      if (reason === "missing checkout")
        renameSync(repo.root + "-old", repo.root);
      assert.notEqual(decide("enable").entries[0].stamp, stamp);
      send(other);
      assert.equal(inspect().rows.length, 0);
      sender()(other);
      assert.equal(inspect().rows.length, 1);
    },
  );
}
