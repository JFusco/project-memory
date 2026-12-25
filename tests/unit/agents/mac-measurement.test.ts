import assert from "node:assert/strict";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import type { PanelItem } from "../../../server/agents/lesson-panel.ts";
import { access } from "../../../server/store/access.ts";
import { identity } from "../../../server/projects/identity.ts";
import { inboxCard } from "../../../server/lessons/inbox/card.ts";
import { savedHintTokens } from "../../../server/lessons/inbox/saved.ts";
import { insertPrivateLesson } from "../../../server/lessons/inbox/save.ts";
import { reviewTargets } from "../../../server/lessons/inbox/review.ts";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";
import { panelChoice } from "../../../server/agents/lesson-panel.ts";
import {
  inventoryClaim,
  inventoryHintClaim,
  recordProvenance,
} from "../../../server/lessons/inbox/provenance.ts";
import { encodeRoster } from "../../../server/projects/proposal-registry.ts";
import { withRoster } from "../../../server/store/proposal-roster.ts";
import { storeFile } from "../../../server/store/file.ts";
import { enrollment } from "../projects/proposal-fixture.ts";

const card = {
  operation: "test",
  symptom: "incomplete-result",
  problem: "The count missed files in nested folders.",
  fix: "Include all subfolders in the file search.",
  check: "Compared the selected files to the tracked list.",
};
const save = { action: "save", ...card, claim: inventoryClaim };
const yes = () => true;

async function pending(
  t: TestContext,
  changed = true,
  writers = ["claude", "grok"],
) {
  const f = enrollment(t);
  const {
    directory,
    repo: { root },
    home,
    git,
    connect,
    change,
  } = f;
  mkdirSync(join(root, "tests/unit/sub"), { recursive: true });
  for (const name of ["one", "sub/two"])
    writeFileSync(
      join(root, "tests/unit", name + ".test.ts"),
      "throw Error('do not run');",
    );
  const commit = (deep: boolean) => {
    const pattern = "tests/unit/" + (deep ? "**/" : "") + "*.test.ts";
    writeFileSync(
      join(root, "package.json"),
      JSON.stringify({ scripts: { test: "node --test '" + pattern + "'" } }),
    );
    git("-C", root, "add", "tests", "package.json");
    git("-C", root, "commit", "--allow-empty", "-qm", "inventory");
  };
  commit(!changed);
  commit(true);
  if (writers.includes("codex")) f.builds.codex = "c".repeat(64);
  change("apply", writers);
  for (const writer of writers)
    connect(writer)({ version: 1, ...card }, yes, yes);
  const open = async (kind = "saved", source = home) => {
    const list = { action: "list", kind, checkout: root, source, page: 0 };
    const { data } = await reviewOnMac(list);
    assert.ok(data);
    const { binding, checkoutId, revisionId, value } = data;
    assert.equal(value.items.length, 1);
    assert.ok(!("measurement" in value.items[0]));
    assert.ok(!JSON.stringify(data).includes("hintOptIn"));
    assert.doesNotMatch(
      JSON.stringify(value),
      /"(provider|stamp|contributors|token)":/,
    );
    assert.ok(!JSON.stringify(data).includes(inventoryClaim));
    assert.ok(!JSON.stringify(data).includes(inventoryHintClaim));
    return {
      ...list,
      action: "open",
      ref: value.items[0].ref,
      binding,
      checkoutId,
      revisionId,
    };
  };
  const request = await open("pending");
  async function read(
    installation = () => directory,
    input?: Awaited<ReturnType<typeof open>>,
    hintOptIn = false,
  ) {
    let status;
    const result = await reviewOnMac(
      input ?? (await open()),
      (item) => {
        assert.equal(item.kind, "saved");
        assert.ok(!("claim" in item));
        assert.ok(!("contributors" in item));
        if (hintOptIn) assert.equal(item.hintOptIn, true);
        else assert.ok(!("hintOptIn" in item));
        status = item.measurement;
        return { action: "cancel" };
      },
      Date.now,
      yes,
      yes,
      installation,
    );
    assert.deepEqual(result, { state: "cancelled" });
    return status;
  }
  return { ...f, request, open, read, commit };
}

test("a private opt-in checks a historical change only on open and never writes a result", async (t) => {
  const { request, open, read, directory, home, repo, commit } =
    await pending(t);
  assert.deepEqual(await reviewOnMac(request, () => save), { state: "saved" });
  const file = storeFile(home, repo.project, false).file;
  const roster = join(directory, readdirSync(directory)[0]);
  const snapshot = () => [readFileSync(file), readFileSync(roster)];
  const before = snapshot(),
    offered = await open();
  assert.equal(await read(), "verified");
  assert.deepEqual(snapshot(), before);
  assert.equal(await read(() => join(directory, "missing")), "unavailable");
  assert.equal(
    await read(() => {
      throw Error("Installation unavailable");
    }),
    "unavailable",
  );
  assert.deepEqual(await reviewOnMac({ ...offered, ref: "0".repeat(64) }), {
    state: "stale",
  });
  const duplicate = join(home, "..", "other");
  mkdirSync(duplicate, { mode: 0o700 });
  copyFileSync(file, join(duplicate, repo.project + ".sqlite"));
  assert.equal(
    await read(() => directory, await open("saved", duplicate)),
    "unavailable",
  );
  commit(true);
  assert.deepEqual(await reviewOnMac(offered, () => save), {
    state: "checkout-changed",
  });
  assert.equal(await read(), "unavailable");
});

test("two searches on one commit do not verify a historical repair or unlinked prose", async (t) => {
  const { request, read } = await pending(t, false);
  assert.deepEqual(await reviewOnMac(request, () => save), { state: "saved" });
  assert.equal(await read(), "compared");
  const second = await pending(t);
  assert.deepEqual(
    await reviewOnMac(second.request, () => ({ action: "save", ...card })),
    { state: "saved" },
  );
  assert.equal(await second.read(), "unassociated");
});

test("a late authorization recheck cannot endorse the result", async (t) => {
  const { request, read, directory } = await pending(t);
  assert.deepEqual(await reviewOnMac(request, () => save), { state: "saved" });
  let reads = 0;
  t.mock.method(performance, "now", () => (reads < 2 ? 0 : 2000));
  assert.equal(
    await read(() => {
      reads++;
      return directory;
    }),
    "unavailable",
  );
  assert.equal(reads, 2);
});

for (const writers of [["grok"], ["claude", "codex", "grok"]]) {
  test("no new automatic hint for " + writers.join(" and "), async (t) => {
    const { request, read, stored } = await pending(t, true, writers);
    const before = stored();
    assert.equal(before.copies.length, writers.length);
    assert.deepEqual(
      await reviewOnMac(request, () => ({
        ...save,
        claim: inventoryHintClaim,
      })),
      { state: "invalid-edit" },
    );
    assert.deepEqual(stored(), before);
    assert.deepEqual(await reviewOnMac(request, () => save), {
      state: "saved",
    });
    assert.equal(await read(), "verified");
  });
}

for (const claim of [inventoryClaim, inventoryHintClaim]) {
  test(
    "denial before display with both grant rows intact withholds " + claim,
    async (t) => {
      const { request, open, read, directory, stored } = await pending(
        t,
        true,
        ["claude", "codex"],
      );
      assert.deepEqual(await reviewOnMac(request, () => ({ ...save, claim })), {
        state: "saved",
      });
      assert.equal(
        await read(undefined, undefined, claim === inventoryHintClaim),
        "verified",
      );
      let reads = 0;
      const outcome = await read(() => {
        if (++reads === 2)
          withRoster(directory, true, (lock) => lock.publish(encodeRoster([])));
        return directory;
      });
      assert.equal(reads, 2);
      assert.equal(stored().writers.length, 2);
      assert.equal(outcome, "unavailable");
      assert.equal(await read(), "unavailable");
      assert.deepEqual(
        await reviewOnMac(await open(), () => ({ action: "forget" })),
        { state: "forgotten" },
      );
    },
  );
}

test("a changed contributor cannot reinstate old evidence and selection never accepts a proof", async (t) => {
  const { request, read, change } = await pending(t);
  for (const bad of [
    { ...save, measurement: "verified" },
    { ...save, operation: "import" },
    { ...save, claim: inventoryClaim + "2" },
    { ...save, claim: inventoryHintClaim, symptom: "timeout" },
    { ...save, claim: inventoryHintClaim, recall: true },
    { action: "dismiss", claim: inventoryClaim },
  ])
    assert.throws(() => panelChoice(bad, "pending"), /Invalid/);
  assert.deepEqual(
    await reviewOnMac({ ...request, claim: inventoryClaim }, () => save),
    { state: "unavailable" },
  );
  assert.deepEqual(await reviewOnMac(request, () => save), { state: "saved" });
  assert.equal(await read(), "verified");
  change("revoke", ["grok"]);
  assert.equal(await read(), "unavailable");
  change("apply", ["grok"]);
  assert.equal(await read(), "unavailable");
});

test("the signed review can opt in to hints while retaining the ordinary on-open measurement", async (t) => {
  const { request, read, commit, home, repo, open } = await pending(t, true, [
    "claude",
    "codex",
  ]);
  const linked = { ...save, claim: inventoryHintClaim };
  assert.deepEqual(panelChoice(linked, "pending"), linked);
  assert.deepEqual(await reviewOnMac(request, () => linked), {
    state: "saved",
  });
  assert.equal(await read(undefined, undefined, true), "verified");
  const copy = join(home, "..", "elsewhere");
  mkdirSync(copy, { mode: 0o700 });
  copyFileSync(
    storeFile(home, repo.project, false).file,
    join(copy, repo.project + ".sqlite"),
  );
  assert.equal(await read(undefined, await open("saved", copy)), "unavailable");
  assert.equal(await read(() => join(copy, "missing")), "unavailable");
  assert.equal(await read(undefined, undefined, true), "verified");
  commit(false);
  assert.equal(await read(undefined, undefined, true), "unavailable");
});

test("a local receipt conveys no proof and never masks an independently linked comparison", async (t) => {
  const { repo, origin, home, open, directory } = await pending(t, true, [
    "claude",
  ]);
  const revision = identity(repo.root).revision;
  const current = { ...origin, revision };
  const report = inboxCard(current, { version: 1, ...card })!;
  const token = access(home, repo.project, (s) =>
    insertPrivateLesson(s, current, report.key, report.card, "reported"),
  );
  const shown: PanelItem[] = [];
  const inspect = async (installation: () => string) => {
    const request = await open();
    const result = await reviewOnMac(
      request,
      (item) => {
        shown.push(item);
        return { action: "cancel" };
      },
      Date.now,
      yes,
      yes,
      installation,
    );
    assert.deepEqual(result, { state: "cancelled" });
  };
  await inspect(() => directory);
  // Synthetic association only. No automatic writer can create a claim.
  access(home, repo.project, (s) => {
    const target = reviewTargets(s, current, revision, "pending", 0)!
      .targets[0];
    recordProvenance(s, current, token, inventoryClaim, target.group!.members);
  });
  await inspect(() => directory);
  await inspect(() => join(directory, "unavailable"));
  assert.deepEqual(
    shown.map((item) => item.measurement),
    ["unassociated", "verified", "unavailable"],
  );
  assert.match(shown[0].reportReceipt ?? "", /^[a-f0-9]{64}$/);
  for (const item of shown) {
    assert.equal(item.reportReceipt, shown[0].reportReceipt);
    assert.equal(item.hintOptIn, undefined);
  }
});

test("a reported card stays visible but yields no hint even with matching provenance", async (t) => {
  const { repo, origin, home } = await pending(t, true, ["claude"]);
  const revision = identity(repo.root).revision;
  const current = { ...origin, revision };
  access(home, repo.project, (s) => {
    const target = reviewTargets(s, current, revision, "pending", 0)!
      .targets[0];
    const saveWithClaim = (problem: string, kind: "reviewed" | "reported") => {
      const row = inboxCard(current, { version: 1, ...card, problem })!;
      const token = insertPrivateLesson(s, current, row.key, row.card, kind);
      recordProvenance(
        s,
        current,
        token,
        inventoryHintClaim,
        target.group!.members,
      );
      return token;
    };
    const reviewed = saveWithClaim("The count missed three files", "reviewed");
    const reported = saveWithClaim(card.problem, "reported");
    assert.ok(
      s.db
        .prepare("SELECT 1 FROM lesson_provenance WHERE token=? AND claim=?")
        .get(reported, inventoryHintClaim),
    );
    const saved = reviewTargets(s, current, revision, "saved", 0)!.targets;
    assert.equal(saved.length, 2);
    assert.ok(saved.find((row) => row.token === reported)?.receipt);
    assert.deepEqual([...savedHintTokens(s, current, revision)], [reviewed]);
  });
});
