import assert from "node:assert/strict";
import { test } from "node:test";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { reviewUnassigned } from "../../../server/agents/unassigned-review.ts";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";
import { unassigned } from "./unassigned-fixture.ts";

test("a commit before review is visible, a commit while editing aborts the decision", async (t) => {
  const { git, repo, selected, propose, directory, save, stored } =
    unassigned(t);
  const offer = propose();
  const advance = () =>
    git("-C", repo.root, "commit", "--allow-empty", "-qm", "another revision");
  advance();
  let calls = 0;
  const host = {
    installation: () => directory,
    live: () => true,
    current: () => true,
    accept: () => ++calls === 1,
  };
  let sameRevision: boolean | null | undefined;
  const stale = await reviewUnassigned(selected, offer, {
    ...host,
    present(item) {
      sameRevision = item.sameRevision;
      advance();
      return save;
    },
  });
  assert.equal(stale.state, "unavailable");
  assert.equal(sameRevision, false);
  assert.equal(calls, 0);
  assert.equal(stored().installed, false);
  assert.equal(
    (await reviewUnassigned(selected, offer, { ...host, present: () => save }))
      .state,
    "saved",
  );
  assert.equal(calls, 1);
});

test("a linked checkout sharing the same project cannot present or decide this draft", async (t) => {
  const { git, root, repo, selected, propose, directory, save, stored } =
    unassigned(t);
  const sibling = join(root, "second");
  git("-C", repo.root, "worktree", "add", "--detach", sibling);
  let calls = 0;
  const result = await reviewUnassigned(
    { ...selected, checkout: sibling },
    propose(),
    {
      installation: () => directory,
      live: () => true,
      current: () => true,
      present: () => {
        calls++;
        return save;
      },
      accept: () => {
        calls++;
        return true;
      },
    },
  );
  assert.equal(result.state, "unavailable");
  assert.equal(calls, 0);
  assert.equal(stored().installed, false);
});

test("accept once under reservation, then recheck the source before commit", async (t) => {
  const { selected, propose, directory, save, stored, decide } = unassigned(t);
  const offer = propose();
  assert.equal((await decide(offer, save, () => false)).state, "cancelled");
  assert.equal(stored().installed, false);
  let active = true;
  let calls = 0;
  assert.equal(
    (
      await reviewUnassigned(selected, offer, {
        installation: () => directory,
        live: () => true,
        current: () => active,
        present: () => save,
        accept: () => {
          calls++;
          active = false;
          return true;
        },
      })
    ).state,
    "unavailable",
  );
  assert.equal(calls, 1);
  assert.equal(stored().installed, false);
  assert.equal((await decide(offer)).state, "saved");
});

test("a lost acknowledgment after the private save commits leaves an uncertain result", async (t) => {
  const { propose, decide, save, selected, home, repo } = unassigned(t);
  const offer = propose();
  const file = join(home, repo.project + ".sqlite");
  const original = DatabaseSync.prototype.exec;
  let commits = 0;
  let accepted = false;
  const lost = t.mock.method(
    DatabaseSync.prototype,
    "exec",
    function (this: DatabaseSync, query: string) {
      original.call(this, query);
      if (accepted && query === "COMMIT" && this.location() === file) {
        commits++;
        throw Error("No receipt");
      }
    },
  );
  const result = await decide(offer, save, () => {
    accepted = true;
    return true;
  });
  lost.mock.restore();
  assert.deepEqual(result, { state: "uncertain" });
  assert.equal(commits, 1);
  const page = await reviewOnMac({
    ...selected,
    action: "list",
    kind: "saved",
    page: 0,
  });
  assert.equal(page.data?.value.items.length, 1);
  assert.equal(page.data?.value.items[0].fix, save.fix);
});

test("expiry during editing and clock reversal leave the store alone", async (t) => {
  const { selected, propose, directory, save, stored } = unassigned(t);
  const offer = propose();
  for (const after of [offer.created + 30 * 86400000, offer.created + 1]) {
    let clock = offer.created + 2;
    let calls = 0;
    const result = await reviewUnassigned(
      selected,
      offer,
      {
        installation: () => directory,
        live: () => true,
        current: () => true,
        present: () => {
          clock = after;
          return save;
        },
        accept: () => {
          calls++;
          return true;
        },
      },
      () => clock,
    );
    assert.equal(result.state, "unavailable");
    assert.equal(calls, 0);
    assert.equal(stored().installed, false);
  }
});

test("original IDs and previous edited content both suppress either side of a new save", async (t) => {
  const { save, propose, decide, selected, raw } = unassigned(t);
  const edit = { ...save, fix: "Read every page of results" };
  assert.equal((await decide(propose(), edit)).state, "saved");
  const different = {
    ...raw,
    problem: "Stopped before processing the last batch",
  };
  for (const fix of [raw.fix, edit.fix]) {
    assert.equal(
      (
        await decide(propose({ ...raw, fix }), {
          ...save,
          problem: different.problem,
        })
      ).state,
      "duplicate",
    );
    assert.equal(
      (await decide(propose(different), { ...save, fix })).state,
      "duplicate",
    );
  }
  const page = await reviewOnMac({
    ...selected,
    action: "list",
    page: 0,
    kind: "saved",
  });
  assert.equal(page.data?.value.items.length, 1);
  assert.equal(page.data?.value.items[0].fix, edit.fix);
});
