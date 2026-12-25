import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { connectConfirmedWriter } from "../../../server/lessons/inbox/delivery.ts";
import {
  measureSaved,
  measurementBinding,
} from "../../../server/lessons/inbox/measurement.ts";
import { inventoryHintClaim } from "../../../server/lessons/inbox/provenance.ts";
import { reviewTargets } from "../../../server/lessons/inbox/review.ts";
import { checkoutIdentity } from "../../../server/projects/checkout.ts";
import { confirmedWriters } from "../../../server/projects/confirmed-writers.ts";
import { manageWriters } from "../../../server/projects/proposal-enrollment.ts";
import { registrations } from "../../../server/projects/proposal-registry.ts";
import { access } from "../../../server/store/access.ts";
import {
  readRoster,
  withRoster,
} from "../../../server/store/proposal-roster.ts";
import { read } from "../../../server/store/read.ts";
import { recallFixture } from "../lessons/inbox/recall-fixture.ts";
import { writeFixtureRoster } from "../store/roster-fixture.ts";
import { enrollment } from "./proposal-fixture.ts";

const yes = () => true;
const bodyOf = (directory: string) => readRoster(directory, (body) => body);

function legacyRoster(directory: string) {
  const entries = readRoster(directory, registrations);
  const legacy = JSON.stringify(entries);
  writeFixtureRoster(directory, legacy);
  return legacy;
}

function migrated(directory: string) {
  return readRoster(directory, (body) => {
    const entries = registrations(body);
    assert.equal(body, JSON.stringify({ version: 1, registrations: entries }));
    return entries;
  });
}

test("the first authorized enrollment migrates both projects and preserves unrelated approvals", (t) => {
  const f = enrollment(t);
  const { directory, change, stored, raw, builds, repo } = f;
  change("apply", ["claude"]);
  const other = enrollment(t);
  const selection = { home: other.home, checkout: other.repo.root, builds };
  const { token: expected } = manageWriters(
    directory,
    { ...selection, action: "status", agents: [] },
    yes,
  );
  manageWriters(
    directory,
    {
      ...selection,
      action: "apply",
      agents: ["grok"],
      expected,
    },
    yes,
  );
  const legacy = legacyRoster(directory);
  const original = registrations(legacy);
  const old = original.find((e) => e.root === repo.root)!;
  const unrelated = original.find((e) => e.root === other.repo.root)!;
  assert.ok(unrelated);
  const claude = f.connect();
  claude(raw, yes, yes);
  const initial = stored();
  assert.equal(initial.copies.length, 1);
  assert.equal(f.status().state, "ready");
  assert.throws(() => change("requalify", ["grok"]), /Unknown approval/);
  assert.equal(bodyOf(directory), legacy);

  change("apply", ["grok"]);
  const entries = migrated(directory);
  assert.equal(entries.length, 2);
  assert.deepEqual(
    entries.find((e) => e.root === other.repo.root),
    unrelated,
  );
  const active = entries.find((e) => e.root === repo.root)!;
  assert.deepEqual(active.writers[0], old.writers[0]);
  assert.deepEqual(stored().writers[0], initial.writers[0]);
  assert.deepEqual(stored().copies, initial.copies);

  // Reopen the signed roster with no in-process state from the writer.
  const restarted = execFileSync(
    process.execPath,
    [
      "--disable-warning=ExperimentalWarning",
      "--input-type=module",
      "-e",
      `import { readRoster } from "./server/store/proposal-roster.ts";
     import { registrations } from "./server/projects/proposal-registry.ts";
     process.stdout.write(JSON.stringify(readRoster(process.argv[1],registrations)));`,
      directory,
    ],
    { cwd: new URL("../../../", import.meta.url), encoding: "utf8" },
  );
  assert.deepEqual(JSON.parse(restarted), entries);
  withRoster(directory, false, (lock) =>
    access(f.home, repo.project, (s) => {
      const verify = confirmedWriters(directory, lock, f.origin, s);
      verify();
    }),
  );
  const prepare = () =>
    connectConfirmedWriter(directory, repo.root, "grok", builds.grok);
  const pending = prepare()(raw, yes)!;
  builds.grok = "c".repeat(64);
  assert.equal(f.status().state, "client-changed");
  assert.throws(prepare, /Writer unavailable/);
  assert.equal(change("requalify", ["grok"]).state, "ready");
  const renewed = migrated(directory).find((e) => e.root === repo.root)!;
  assert.deepEqual(renewed.writers, [
    old.writers[0],
    { ...active.writers[1], build: builds.grok },
  ]);
  assert.throws(
    () => pending(yes, yes, performance.now() + 2500),
    /Writer unavailable/,
  );
  assert.deepEqual(stored().copies, initial.copies);
  const confirmed = prepare();
  confirmed(raw, yes)!(yes, yes, performance.now() + 2500);
  assert.equal(stored().copies.length, 2);
  assert.deepEqual(change("revoke", ["grok"]).active, ["claude"]);
  assert.throws(() => confirmed(raw, yes), /Writer unavailable/);
  assert.throws(prepare, /Writer unavailable/);
  assert.deepEqual(stored(), initial);
  assert.deepEqual(new Set(migrated(directory)), new Set([old, unrelated]));
  claude({ ...raw, problem: "Lost the second page" }, yes, yes);
  assert.equal(stored().copies.length, 2);
});

test("migration by revocation preserves measurement until the contributor loses approval", (t) => {
  const { directory, repo, home, origin, save, change } = recallFixture(t);
  save(inventoryHintClaim);
  const legacy = legacyRoster(directory);
  const {
    checkoutId,
    repo: { revision },
  } = checkoutIdentity(repo.root);
  const token = read(
    home,
    repo.project,
    (s) => reviewTargets(s, origin, revision, "saved", 0)!.targets[0].token,
  );
  const binding = () =>
    readRoster(directory, (body) =>
      read(
        home,
        repo.project,
        (s) =>
          measurementBinding(s, origin, token, checkoutId, revision, {
            directory,
            body,
          })?.binding,
      ),
    );
  const measure = () =>
    measureSaved(repo.root, revision, binding(), yes, binding);
  assert.equal(measure(), "verified");
  assert.equal(bodyOf(directory), legacy);
  change("revoke", ["grok"]);
  assert.deepEqual(migrated(directory)[0].active, ["claude"]);
  assert.equal(measure(), "verified");
  change("revoke", ["claude"]);
  assert.equal(measure(), "unavailable");
  change("apply", ["claude"]);
  assert.equal(measure(), "unavailable");
});
