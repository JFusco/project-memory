import assert from "node:assert/strict";
import { copyFileSync, readdirSync, readFileSync, renameSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
  inventoryClaim,
  inventoryHintClaim,
} from "../../../../server/lessons/inbox/provenance.ts";
import { connectInventoryRecall } from "../../../../server/lessons/inbox/recall.ts";
import { reviewTargets } from "../../../../server/lessons/inbox/review.ts";
import { identity } from "../../../../server/projects/identity.ts";
import { access } from "../../../../server/store/access.ts";
import { encodeRoster } from "../../../../server/projects/proposal-registry.ts";
import { withRoster } from "../../../../server/store/proposal-roster.ts";
import { recallFixture } from "./recall-fixture.ts";

const yes = () => true;
const no = () => false;
const deadline = () => performance.now() + 2500;

test("only a pinned contributing route receives a single read-only answer for a recurring omission", (t) => {
  const { ask, beforeEnrollment, file, directory, commit, save, home, repo } =
    recallFixture(t);
  const recall = ask();
  save(inventoryHintClaim);
  save(inventoryHintClaim, ["claude"], "The test total was too small");
  assert.equal(recall(yes, yes, deadline()), false);
  commit(false);
  access(home, repo.project, ({ db }) =>
    db.exec("INSERT INTO deliveries VALUES('sentinel',1)"),
  );
  const roster = join(directory, readdirSync(directory)[0]);
  const bytes = () => [readFileSync(file), readFileSync(roster)];
  const before = bytes();
  let reservations = 0;
  assert.equal(
    recall(yes, () => ++reservations === 1, deadline()),
    true,
  );
  assert.equal(reservations, 1);
  assert.equal(ask("grok")(yes, yes, deadline()), false);
  assert.equal(ask("claude", "b".repeat(64))(yes, yes, deadline()), false);
  assert.equal(beforeEnrollment(yes, yes, deadline()), false);
  assert.equal(recall(no, yes, deadline()), false);
  assert.equal(recall(yes, no, deadline()), false);
  for (const until of [performance.now(), Infinity, NaN])
    assert.equal(recall(yes, yes, until), false);
  assert.deepEqual(bytes(), before);
  commit(true);
  assert.equal(recall(yes, yes, deadline()), false);
});

test("opt-in on a search comparison cannot authorize a later hint for either contributor", (t) => {
  const { git, repo, ask, commit, historicalGrokHint } = recallFixture(t);
  // Both this commit and its parent find every file. A comparison here
  // does not establish a repair even after a real shallow omission.
  git("-C", repo.root, "commit", "--allow-empty", "-qm", "still recursive");
  historicalGrokHint();
  commit(false);
  for (const agent of ["claude", "grok"])
    assert.equal(ask(agent)(yes, yes, deadline()), false);
});

test("withdrawing learning disables pinned and fresh recall", (t) => {
  const { ask, commit, save, change } = recallFixture(t);
  save(inventoryHintClaim);
  commit(false);
  const recall = ask();
  assert.equal(recall(yes, yes, deadline()), true);
  assert.equal(change("withdraw").state, "learning-off");
  assert.equal(recall(yes, yes, deadline()), false);
  assert.equal(ask()(yes, yes, deadline()), false);
});

test("a contributor enrolled at the same commit in another checkout cannot see the original hint", (t) => {
  const { ask, commit, save, change, directory, repo, git, root, builds } =
    recallFixture(t);
  save(inventoryHintClaim);
  commit(false);
  const other = join(root, "other");
  git("-C", repo.root, "worktree", "add", "--detach", other);
  change("apply", ["claude"], other);
  assert.equal(identity(other).project, repo.project);
  assert.equal(identity(other).revision, identity(repo.root).revision);
  const sibling = connectInventoryRecall(
    directory,
    other,
    "claude",
    builds.claude,
  );
  assert.equal(ask()(yes, yes, deadline()), true);
  assert.equal(sibling(yes, yes, deadline()), false);
});

test("earlier measurements, unlinked saves and changing the consent label cannot authorize recall", (t) => {
  const { ask, save, commit, home, repo } = recallFixture(t);
  save(inventoryClaim);
  save(undefined, ["claude"], "Only the direct tests appeared");
  commit(false);
  const recall = ask();
  assert.equal(recall(yes, yes, deadline()), false);
  access(home, repo.project, ({ db }) =>
    db.prepare("UPDATE lesson_provenance SET claim=?").run(inventoryHintClaim),
  );
  assert.equal(recall(yes, yes, deadline()), false);
});

test("a historical Grok hint survives until a contributor loses access and stays revoked after reapproval", (t) => {
  const { historicalGrokHint, ask, change, commit } = recallFixture(t);
  historicalGrokHint();
  commit(false);
  const recall = ask();
  const peer = ask("grok");
  assert.equal(recall(yes, yes, deadline()), true);
  assert.equal(peer(yes, yes, deadline()), true);
  change("revoke", ["grok"]);
  assert.equal(recall(yes, yes, deadline()), false);
  change("apply", ["grok"]);
  for (const check of [recall, peer, ask(), ask("grok")])
    assert.equal(check(yes, yes, deadline()), false);
});

test("a copied file and changed private text cannot supply evidence", (t) => {
  const { save, ask, commit, file, home, repo } = recallFixture(t);
  save(inventoryHintClaim);
  commit(false);
  const recall = ask();
  assert.equal(recall(yes, yes, deadline()), true);
  renameSync(file, file + ".original");
  copyFileSync(file + ".original", file);
  assert.equal(recall(yes, yes, deadline()), false);
  assert.equal(ask()(yes, yes, deadline()), false);
  renameSync(file + ".original", file);
  assert.equal(recall(yes, yes, deadline()), true);
  access(home, repo.project, ({ db }) =>
    db.exec("UPDATE lesson_saved SET fix='An unrelated human edit'"),
  );
  assert.equal(recall(yes, yes, deadline()), false);
});

test("malformed saves count toward the 64-row recall limit but never take a visible page position", (t) => {
  const { save, ask, commit, home, repo, origin } = recallFixture(t);
  save(inventoryHintClaim);
  commit(false);
  const recall = ask();
  const { revision } = identity(repo.root);
  access(home, repo.project, (s) => {
    const page = () => reviewTargets(s, origin, revision, "saved", 0)!;
    const before = page();
    assert.equal(before.targets.length, 1);
    s.db.exec(`
      WITH RECURSIVE copies(n) AS (VALUES(1) UNION ALL SELECT n+1 FROM copies WHERE n<64)
      INSERT INTO lesson_saved SELECT printf('%064x',n),epoch,tree,root,saved+n,
        printf('%0101x',n),version,operation,symptom,problem,fix,"check"
        FROM lesson_saved CROSS JOIN copies;
    `);
    s.db
      .prepare(
        `INSERT INTO lesson_provenance
      SELECT token,'invalid',?,'[]','invalid' FROM lesson_saved
      WHERE token NOT IN (SELECT token FROM lesson_provenance)`,
      )
      .run(inventoryHintClaim);
    s.db.exec(
      `UPDATE lesson_saved SET fix=printf('%0961x',2) WHERE id=printf('%064x',2)`,
    );
    assert.deepEqual(page(), { ...before, withheld: 64 });
  });
  assert.equal(recall(yes, yes, deadline()), false);
  access(home, repo.project, ({ db }) =>
    db.exec("DELETE FROM lesson_saved WHERE id=printf('%064x',1)"),
  );
  assert.equal(recall(yes, yes, deadline()), true);
});

for (const change of ["forget", "deny", "forget newer duplicate"] as const) {
  test(change + " during replay wins before any reservation", (t) => {
    const { save, ask, commit, forget, directory } = recallFixture(t);
    save(inventoryHintClaim);
    if (change === "forget newer duplicate")
      save(inventoryHintClaim, ["claude"], "Subfolder cases were missing");
    commit(false);
    const recall = ask();
    let probes = 0,
      reservations = 0,
      changed = false;
    function current() {
      // The second probe is outside both snapshots, before historical replay.
      if (++probes === 2) {
        if (change === "deny")
          withRoster(directory, true, (lock) => lock.publish(encodeRoster([])));
        else forget();
        changed = true;
      }
      return true;
    }
    assert.equal(
      recall(current, () => ++reservations === 1, deadline()),
      false,
    );
    assert.ok(changed);
    assert.equal(reservations, 0);
    // A different, still-consented save may qualify on a later request only.
    assert.equal(
      recall(yes, yes, deadline()),
      change === "forget newer duplicate",
    );
  });
}
