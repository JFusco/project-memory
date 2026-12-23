import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { withQueue } from "../../../server/store/desktop-queue.ts";
import { storeFile } from "../../../server/store/file.ts";
import { staging } from "../lessons/desktop/fixture.ts";

test("rollback blocks new intake across restarts until time catches up or the operator resets", (t) => {
  const {
    time,
    change,
    decide,
    run,
    preview,
    subject,
    card,
    sender,
    inspect,
    home,
    repo,
    directory,
  } = staging(t);
  change("apply", ["grok"]);
  const cli = join(directory, readdirSync(directory)[0]);
  const project = storeFile(home, repo.project, false).file;
  const originals = [project, cli].map((f) => readFileSync(f));
  decide("enable");
  const early = sender();
  early();
  time.now += 500;
  const active = preview();
  assert.equal(active.clockBlocked, false);
  assert.throws(
    () => run({ ...subject, action: "reset", expected: active.token }),
    /Stale preview/,
  );
  assert.throws(
    () => run({ action: "reset", expected: preview({}).token }),
    /Clock recovered/,
  );
  assert.equal(inspect().rows.length, 1);
  time.now -= 1;
  const original = inspect();
  const blocked = preview();
  assert.equal(blocked.clockBlocked, true);
  sender()({ ...card, fix: "Flush the final buffered result separately" });
  early({ ...card, action: "reset" });
  const reset = { ...subject, action: "reset", expected: blocked.token };
  assert.throws(() => run(reset, () => false), /closed/);
  assert.throws(() => run({ ...reset, expected: active.token }), /Stale/);
  assert.deepEqual(inspect(), original);
  time.now++;
  assert.equal(preview().clockBlocked, false);
  assert.throws(() => run(reset), /Stale|recovered/);
  time.now--;
  const recovered = run(reset);
  assert.equal(recovered.clockBlocked, false);
  assert.equal(recovered.state, "enabled");
  assert.throws(() => run(reset), /Stale/);
  assert.deepEqual(inspect(), { rows: [], rate: [], grants: original.grants });
  early();
  assert.equal(inspect().rows.length, 0);
  sender()();
  assert.equal(inspect().rows.length, 1);
  assert.notEqual(inspect().rows[0].ref, original.rows[0].ref);
  assert.deepEqual(
    [project, cli].map((f) => readFileSync(f)),
    originals,
  );
});

test("clock rollback still allows revocation, invalidating an earlier reset preview", (t) => {
  const { time, decide, run, preview, inspect, sender } = staging(t);
  const { stamp } = decide("enable").entries[0];
  sender()();
  time.now--;
  const blocked = preview({});
  assert.equal(blocked.clockBlocked, true);
  const after = decide("revoke", {}, stamp);
  assert.equal(after.clockBlocked, true);
  assert.deepEqual(inspect(), { rows: [], rate: [], grants: [] });
  assert.throws(
    () => run({ action: "reset", expected: blocked.token }),
    /Stale/,
  );
  assert.equal(decide("reset", {}).clockBlocked, false);
});

test("a suppression marker uses the original creation time up to the inclusive cutoff", (t) => {
  const { time, decide, sender, inspect, directory } = staging(t);
  decide("enable");
  sender()();
  const first = inspect().rows[0];
  withQueue(directory, {}, ({ db }) =>
    db.exec(`UPDATE desktop_drafts SET state='dismissed',
    version=NULL,operation=NULL,symptom=NULL,problem=NULL,fix=NULL,"check"=NULL,revision=NULL`),
  );
  time.now += 30 * 86400000 - 1;
  sender()();
  const [marker] = inspect().rows;
  assert.equal(marker.state, "dismissed");
  assert.equal(marker.problem, null);
  assert.equal(marker.created, first.created);
  time.now++;
  sender()();
  const [fresh] = inspect().rows;
  assert.equal(fresh.state, "draft");
  assert.equal(fresh.created, time.now);
  assert.equal(fresh.fingerprint, first.fingerprint);
});
