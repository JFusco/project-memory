import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, readdirSync, copyFileSync, renameSync } from "node:fs";
import { basename, join } from "node:path";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";
import { reviewUnassigned } from "../../../server/agents/unassigned-review.ts";
import { storeFile } from "../../../server/store/file.ts";
import { read } from "../../../server/store/read.ts";
import { access } from "../../../server/store/access.ts";
import { initializeProofs } from "../../../server/store/proof.ts";
import { initializeShares } from "../../../server/store/sharing.ts";
import { initializeInbox } from "../../../server/store/inbox.ts";
import { initializeProvenance } from "../../../server/store/provenance.ts";
import {
  inventoryClaim,
  inventoryHintClaim,
} from "../../../server/lessons/inbox/provenance.ts";
import { unassigned } from "./unassigned-fixture.ts";

test("a native decision is required even if the whole offer is known", async (t) => {
  const { repo, home, selected, directory, save, propose, decide } =
    unassigned(t);
  const { file } = storeFile(home, repo.project, false);
  const before = readFileSync(file);
  const initial = readdirSync(directory);
  const offer = propose();
  const scripted = await reviewOnMac(
    { ...selected, action: "unassigned", offer },
    () => save,
  );
  assert.notEqual(scripted.state, "saved");
  for (const choice of [
    { action: "cancel" },
    { action: "dismiss" },
    { ...save, claim: "inventory" },
    { ...save, trusted: true },
    { ...save, check: save.problem },
    { ...save, problem: "/tmp/forbidden.txt" },
    { ...save, approved: true },
  ]) {
    const result = await decide(offer, choice);
    assert.notEqual(result.state, "saved");
    assert.ok(!JSON.stringify(result).includes(save.fix));
  }
  assert.deepEqual(readFileSync(file), before);
  const edited = {
    ...save,
    operation: "test",
    symptom: "incomplete-result",
    problem: "The count missed files in nested folders",
    fix: "Include every subfolder in the file search",
    check: "Compared the selected files to the tracked list",
  };
  let accepted = 0;
  const accept = () => ++accepted === 1;
  for (const claim of [inventoryClaim, inventoryHintClaim]) {
    const result = await decide(offer, { ...edited, claim }, accept);
    assert.deepEqual(result, { state: "unavailable" });
    assert.equal(accepted, 0);
    assert.deepEqual(readFileSync(file), before);
  }
  assert.deepEqual(readdirSync(directory), initial);
  assert.deepEqual(await decide(offer, edited, accept), { state: "saved" });
  assert.equal(accepted, 1);
});

test("a repository replacement invalidates a pinned Mac selection before store lookup", async (t) => {
  const { repo, home, root, init, selected, propose, decide } = unassigned(t);
  assert.equal((await decide(propose())).state, "saved");
  const list = { ...selected, action: "list", kind: "saved", page: 0 };
  const { data } = await reviewOnMac(list);
  assert.ok(data);
  const { checkoutId, revisionId } = data;
  renameSync(join(repo.root, ".git"), join(root, "previous-git"));
  const replacement = init(basename(repo.root));
  assert.equal(replacement.root, repo.root);
  assert.notEqual(replacement.project, repo.project);
  assert.ok(!readdirSync(home).includes(replacement.project + ".sqlite"));
  for (const pin of [
    { checkoutId, revisionId },
    { checkoutId },
    { revisionId },
  ])
    assert.deepEqual(await reviewOnMac({ ...list, ...pin }), {
      state: "checkout-changed",
    });
});

test("a byte-identical replacement of the private store invalidates the offer", async (t) => {
  const { repo, home, propose, decide, stored } = unassigned(t);
  const second = propose();
  const { file } = storeFile(home, repo.project, false);
  renameSync(file, file + ".before");
  copyFileSync(file + ".before", file);
  assert.notEqual((await decide(second)).state, "saved");
  assert.equal(stored().installed, false);
});

test("the operator confirms the edited text for the listed checkout once", async (t) => {
  const { repo, home, selected, directory, save, propose, decide, stored } =
    unassigned(t);
  const offer = propose();
  let accepted = 0;
  const fix = "Process additional pages until no continuation remains";
  const result = await reviewUnassigned(selected, offer, {
    installation: () => directory,
    current: () => true,
    live: () => true,
    accept: () => ++accepted === 1,
    present: (item) => {
      assert.equal(item.checkout, repo.root);
      assert.equal(item.folder, home);
      assert.equal(item.fix, save.fix);
      assert.equal(stored().installed, false);
      return { ...save, fix };
    },
  });
  assert.equal(result.state, "saved");
  assert.equal(accepted, 1);
  assert.notEqual((await decide(offer)).state, "saved");
  const list = { ...selected, action: "list", kind: "saved", page: 0 };
  const { data } = await reviewOnMac(list);
  assert.ok(data);
  const { binding, checkoutId, revisionId, value } = data;
  assert.equal(value.items.length, 1);
  assert.equal(value.items[0].fix, fix);
  assert.deepEqual(value.items[0].agents, []);
  const opened = {
    ...list,
    action: "open",
    binding,
    checkoutId,
    revisionId,
    ref: value.items[0].ref,
  };
  const removed = await reviewOnMac(opened, (item) => {
    assert.equal(item.hintOptIn, undefined);
    return { action: "forget" };
  });
  assert.equal(removed.state, "forgotten");
  assert.deepEqual((await reviewOnMac(list)).data?.value.items, []);
});

for (const version of [5, 6, 7, 8, 9, 10, 11, 12, 13]) {
  test(
    "confirmed save preserves capabilities of layout " + version,
    async (t) => {
      const { home, repo, propose, decide } = unassigned(t);
      const base = 5 + ((version - 5) % 3);
      access(home, repo.project, ({ db }) => {
        if (base >= 6) initializeProofs(db);
        if (base === 7) initializeShares(db);
        if (version >= 8) initializeInbox(db);
        if (version >= 11) initializeProvenance(db);
      });
      assert.equal((await decide(propose())).state, "saved");
      read(home, repo.project, ({ db }) => {
        assert.equal(
          db.prepare("PRAGMA user_version").get()?.user_version,
          version < 8 ? version + 3 : version,
        );
        if (version >= 11)
          assert.equal(
            db.prepare("SELECT 1 FROM lesson_provenance").get(),
            undefined,
          );
      });
    },
  );
}

test("malformed offers never open an editor", async (t) => {
  const { selected, directory, propose, stored, save } = unassigned(t);
  const offer = propose();
  let presented = 0;
  for (const invalid of [
    { revision: "" },
    { created: Number.NaN },
    { ref: "" },
    { draft: { ...offer.draft, trusted: true } },
    { draft: { ...offer.draft, fix: "/tmp/private.txt" } },
  ]) {
    const result = await reviewUnassigned(
      selected,
      { ...offer, ...invalid },
      {
        installation: () => directory,
        live: () => true,
        current: () => true,
        present: () => {
          presented++;
          return save;
        },
        accept: () => true,
      },
    );
    assert.equal(result.state, "unavailable");
  }
  assert.equal(presented, 0);
  assert.equal(stored().installed, false);
});
