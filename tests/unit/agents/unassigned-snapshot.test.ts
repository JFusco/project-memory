import { lessonSelection } from "../../../server/agents/lesson-selection.ts";
import { access } from "../../../server/store/access.ts";
import { read } from "../../../server/store/read.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { reviewUnassigned } from "../../../server/agents/unassigned-review.ts";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";
import { unassigned } from "./unassigned-fixture.ts";

test("review binds both revisions and freezes the original fields before the first check", async (t) => {
  const { repo, git, selected, directory, save, propose, raw } = unassigned(t);
  const offer = propose({ ...raw });
  git("-C", repo.root, "commit", "--allow-empty", "-qm", "new revision");
  const latest = propose().revision;
  let live = true;
  let checkedAfterAcceptance = 0;
  const result = await reviewUnassigned(selected, offer, {
    installation: () => directory,
    current(snapshot) {
      assert.ok(Object.isFrozen(snapshot) && Object.isFrozen(snapshot.draft));
      assert.deepEqual(snapshot.draft, raw);
      if (!live) checkedAfterAcceptance++;
      return true;
    },
    live: () => live,
    present(item) {
      assert.equal(item.revision, latest);
      assert.equal(item.arrivalRevision, offer.revision);
      assert.equal(item.sameRevision, false);
      offer.draft.fix = "Updated after the review started";
      return save;
    },
    accept() {
      live = false;
      return true;
    },
  });
  assert.equal(result.state, "saved");
  assert.ok(checkedAfterAcceptance > 0);
  const resultPage = await reviewOnMac({
    ...selected,
    action: "list",
    kind: "saved",
    page: 0,
  });
  assert.equal(resultPage.data?.value.items[0].fix, raw.fix);
});

test("only the exact text the operator approved can be kept", async (t) => {
  const { save, propose, decide, stored } = unassigned(t);
  let accepted = 0;
  const offer = propose();
  for (const field of ["problem", "fix", "check"] as const) {
    const edit = { ...save, [field]: "  " + save[field] };
    const result = await decide(offer, edit, () => ++accepted === 1);
    assert.equal(result.state, "invalid-edit");
    assert.equal(accepted, 0);
    assert.equal(stored().installed, false);
  }
  assert.equal(
    (await decide(offer, save, () => ++accepted === 1)).state,
    "saved",
  );
  assert.equal(accepted, 1);
});

test("an invalid host acknowledgment cannot accept a save", async (t) => {
  const { selected, directory, save, propose, stored } = unassigned(t);
  const offer = propose();
  for (const phase of ["live", "current", "accept"]) {
    const check = (name: string) => () =>
      name === phase ? (Promise.resolve(false) as unknown as boolean) : true;
    const result = await reviewUnassigned(selected, offer, {
      installation: () => directory,
      current: check("current"),
      live: check("live"),
      present: () => save,
      accept: check("accept"),
    });
    assert.equal(
      result.state,
      phase === "current" ? "unavailable" : "cancelled",
    );
    assert.equal(stored().installed, false);
  }
});

test("a pending submission from a later clock still blocks the same lesson", async (t) => {
  const { home, repo, save, propose, decide, stored, change, connect, raw } =
    unassigned(t);
  change("apply", ["claude"]);
  connect()(
    raw,
    () => true,
    () => true,
  );
  access(home, repo.project, ({ db }) =>
    db.prepare("UPDATE lesson_pending SET created=?").run(Date.now() + 3600000),
  );
  const before = stored();
  assert.equal(before.copies.length, 1);
  assert.equal((await decide(propose(), save)).state, "duplicate");
  assert.deepEqual(stored(), before);
});

test("old collection callers keep their original response", (t) => {
  const { selected, repo, home } = unassigned(t);
  const list = lessonSelection({
    ...selected,
    action: "list",
    kind: "saved",
    page: 0,
  });
  assert.deepEqual(Object.keys(read(home, repo.project, list.confirm)).sort(), [
    "anchor",
    "scope",
  ]);
});

for (const reason of ["clock", "invalid receipt"]) {
  test(
    "a saved edit withheld because of " +
      reason +
      " still prevents a second save",
    async (t) => {
      const { selected, directory, repo, home, propose, save, raw, decide } =
        unassigned(t);
      const offer = propose();
      const fix = "Continue fetching results until all pages have been read";
      const changed = { ...save, fix };
      const earlier = await reviewUnassigned(
        selected,
        offer,
        {
          installation: () => directory,
          live: () => true,
          current: () => true,
          present: () => changed,
          accept: () => true,
        },
        () => offer.created + (reason === "clock" ? 3600000 : 0),
      );
      assert.equal(earlier.state, "saved");
      if (reason === "invalid receipt")
        access(home, repo.project, ({ db }) =>
          db.exec("UPDATE lesson_saved SET token='broken'"),
        );
      const page = await reviewOnMac({
        ...selected,
        action: "list",
        kind: "saved",
        page: 0,
      });
      assert.equal(page.data?.value.items.length, 0);
      assert.equal(page.data?.value.withheld, 1);
      assert.equal(
        (await decide(propose({ ...raw, fix }), changed)).state,
        "duplicate",
      );
      assert.equal(
        read(
          home,
          repo.project,
          ({ db }) =>
            db.prepare("SELECT count(*) n FROM lesson_saved").get()?.n,
        ),
        1,
      );
      const other = "Resume from the last recorded position";
      assert.equal(
        (await decide(propose({ ...raw, fix: other }), { ...save, fix: other }))
          .state,
        "saved",
      );
    },
  );
}
