import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { proposed } from "./desktop-fixture.ts";
import { withQueue } from "../../../server/store/desktop-queue.ts";
import { configure } from "../../../server/projects/configure.ts";
import { access } from "../../../server/store/access.ts";
import { setLearning } from "../../../server/projects/learning.ts";

test("a new page of incoming suggestions cannot redirect or block a listed draft", async (t) => {
  const { card, run, open, list, time, sender, inspect } = await proposed(t);
  const send = sender();
  for (let n = 0; n < 8; n++) {
    time.now += 3600001;
    send({ ...card, problem: "The reader skipped a page after batch " + n });
  }
  assert.equal((await list()).more, true);
  assert.equal((await list(1)).items[0].ref, open.ref);
  const result = await run(open, (item) => {
    assert.equal(item.problem, card.problem);
    return { action: "dismiss" };
  });
  assert.equal(result.state, "dismissed");
  assert.equal(inspect().rows[0].state, "dismissed");
  assert.equal((await list()).items.length, 8);
});

test("renewal governs intake only, an existing review can finish with the same grant", async (t) => {
  const { request, run, decide, subject, save, inspect } = await proposed(t);
  const result = await run(request, () => {
    assert.equal(
      decide("requalify", { ...subject, build: "c".repeat(64) }).state,
      "enabled",
    );
    return save;
  });
  assert.equal(result.state, "saved");
  assert.equal(inspect().rows[0].state, "saved");
});

test("revocation and re-enrollment cannot revive a stale review", async (t) => {
  const { request, run, decide, sender, save, inspect, stored } =
    await proposed(t);
  const result = await run(request, () => {
    decide("revoke", {}, String(inspect().grants[0].stamp));
    decide("enable");
    sender()();
    return save;
  });
  assert.equal(result.state, "stale");
  assert.equal(inspect().rows[0].state, "draft");
  assert.equal(stored().installed, false);
});

test("withhold invalid versions, future drafts and changed text without hiding the next page", async (t) => {
  const { list, time, directory, card, sender } = await proposed(t);
  const send = sender();
  for (let n = 0; n < 8; n++) {
    time.now += 3600001;
    send({ ...card, problem: "Another page was skipped after batch " + n });
  }
  withQueue(directory, {}, ({ db }) => {
    db.exec(`UPDATE desktop_drafts SET version=9223372036854775807 WHERE rowid=9;
 UPDATE desktop_drafts SET created=created+100000000 WHERE rowid=8;
 UPDATE desktop_drafts SET problem='Different wording about an unrelated issue' WHERE rowid=7`);
  });
  const first = await list();
  assert.equal(first.withheld, 3);
  assert.equal(first.items.length, 5);
  assert.equal(first.more, true);
  assert.equal((await list(1)).items[0].problem, card.problem);
});

test("a checkout with a leading space has a valid display label and keeps its exact path", async (t) => {
  const { init, home, subject, decide, sender, list, run, open, repo } =
    await proposed(t);
  const imports = init(" Imports");
  configure(home, imports);
  access(home, imports.project, (s) => setLearning(s, imports.project, true));
  assert.equal(
    decide("enable", { ...subject, checkout: imports.root }).state,
    "enabled",
  );
  sender()(undefined, imports.root);
  const page = await list();
  assert.equal(page.withheld, 0);
  assert.deepEqual(page.items.map((item) => item.project).sort(), [
    "Imports",
    "demo",
  ]);
  for (const [project, checkout] of [
    ["Imports", imports.root],
    ["demo", repo.root],
  ]) {
    const item = page.items.find((row) => row.project === project);
    assert.ok(item);
    let displayed = false;
    const result = await run(
      { ...open, ref: item.ref, checkout, source: home },
      (panel) => {
        assert.equal(panel.project, item.project);
        assert.equal(panel.checkout, checkout);
        assert.equal(panel.canSave, true);
        displayed = true;
        return { action: "cancel" };
      },
    );
    assert.equal(result.state, "cancelled");
    assert.ok(displayed);
  }
});

for (const { name, label, saved, escaped } of [
  {
    name: "Imports\uFE0E",
    label: "Imports",
    saved: false,
    escaped: "Imports\\u{FE0E}",
  },
  { name: "\u2800", label: "Checkout", saved: false, escaped: "\\u{2800}" },
  { name: "Imports", label: "Imports", saved: true, escaped: "Saved\\u{20}" },
]) {
  test(`a display-unsafe ${saved ? "saved folder" : JSON.stringify(name)} leaves its draft dismissible`, async (t) => {
    const {
      init,
      home,
      root,
      directory,
      subject,
      decide,
      sender,
      list,
      run,
      open,
      save,
    } = await proposed(t);
    const repo = init(name);
    const source = saved ? join(root, "Saved ") : home;
    configure(source, repo);
    access(source, repo.project, (s) => setLearning(s, repo.project, true));
    assert.equal(
      decide("enable", { ...subject, checkout: repo.root, home: source }).state,
      "enabled",
    );
    sender()(undefined, repo.root);
    const grants = () =>
      withQueue(directory, { readOnly: true }, ({ db }) =>
        db.prepare("SELECT root,home FROM desktop_sources ORDER BY root").all(),
      );
    const before = grants();
    assert.ok(
      before.some((grant) => grant.root === repo.root && grant.home === source),
    );
    const page = await list();
    assert.equal(page.withheld, 0);
    assert.deepEqual(page.items.map((item) => item.project).sort(), [
      label,
      "demo",
    ]);
    const item = page.items.find((row) => row.project === label);
    assert.ok(item);
    const request = { ...open, ref: item.ref, checkout: repo.root, source };
    for (const choice of [save, { action: "dismiss" }]) {
      const result = await run(request, (panel) => {
        assert.equal(panel.project, item.project);
        assert.equal(panel.checkout, saved ? repo.root : join(root, escaped));
        assert.equal(panel.folder, saved ? join(root, escaped) : home);
        assert.equal(panel.canSave, false);
        assert.equal(panel.canConfirm, undefined);
        assert.equal(panel.sameRevision, null);
        return choice;
      });
      assert.equal(
        result.state,
        choice.action === "save" ? "stale" : "dismissed",
      );
    }
    assert.deepEqual(grants(), before);
    assert.deepEqual(
      (await list()).items.map((remaining) => remaining.ref),
      [open.ref],
    );
  });
}
