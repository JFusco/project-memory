import assert from "node:assert/strict";
import { test } from "node:test";
import { disable, configure } from "../../../server/projects/configure.ts";
import {
  reviewTask,
  type Operator,
} from "../../../server/sessions/operator.ts";
import { access } from "../../../server/store/access.ts";
import { hasDiscoveryLayout } from "../../../server/store/discovery.ts";
import { fixture } from "../../fixture.ts";
import { setup } from "./chat.ts";

const local: Operator = {
  open: () => true,
  pick: () => 0,
  propose: () => null,
  confirm: () => {
    throw Error("unexpected save");
  },
};

test("unstable offers and indistinguishable titles cannot select a note", (t) => {
  const p = setup(t);
  p.seed();
  let now = 0;
  const pick = (during: () => void) =>
    reviewTask(
      p.home,
      p.repo,
      {
        ...local,
        pick: () => {
          during();
          return 0;
        },
        propose: assert.fail,
      },
      () => now,
    );
  assert.throws(
    () =>
      pick(() => {
        now += 120000;
      }),
    /Stale/,
  );
  assert.throws(
    () =>
      pick(() => {
        p.seed("Other");
      }),
    /Stale/,
  );
  p.seed("Daily totals");
  assert.throws(
    () =>
      reviewTask(p.home, p.repo, {
        ...local,
        pick: (titles) => titles.indexOf("Daily totals"),
        propose: assert.fail,
      }),
    /Indistinguishable/,
  );
});

test("an approval cannot override a newer save or project disable", (t) => {
  const p = setup(t);
  p.seed();
  const run = (during: () => void) =>
    reviewTask(p.home, p.repo, {
      ...local,
      propose: () => ({ next: "Obsolete" }),
      confirm: () => {
        during();
        return true;
      },
    });
  assert.throws(
    () =>
      run(() => {
        const c = p.open(),
          r = c.choose(c.list().choices[0].choice);
        c.save(r.receipt, "Fresh");
      }),
    /conflict/,
  );
  const newer = p.snapshot();
  assert.equal(newer[0].version, 2);
  assert.throws(() =>
    run(() => {
      p.store(disable);
      configure(p.home, p.repo);
    }),
  );
  assert.deepEqual(p.snapshot(), newer);
  assert.throws(() => reviewTask(p.home, { ...p.repo, tree: "other" }, local));
});

test("a new isolated project extends only on the first authorized save and creates no provider grant", (t) => {
  const p = fixture(t, false);
  const layout = () =>
    access(p.home, p.repo.project, (s) => hasDiscoveryLayout(s.db));
  const run = (confirm: () => boolean) =>
    reviewTask(p.home, p.repo, {
      ...local,
      pick(titles) {
        assert.deepEqual(titles, []);
        return "new";
      },
      propose: () => ({ title: "Daily totals", next: "Test both batches" }),
      confirm,
    });
  assert.equal(
    run(() => false),
    undefined,
  );
  assert.equal(layout(), false);
  assert.deepEqual(
    run(() => true),
    { version: 1, saved: true },
  );
  assert.equal(layout(), true);
  assert.deepEqual(
    access(p.home, p.repo.project, (s) =>
      s.db.prepare("SELECT * FROM handoff_grants").all(),
    ),
    [],
  );
});

test("a revision change during confirmation closes the review without saving", (t) => {
  const p = setup(t);
  p.seed();
  const before = p.snapshot();
  assert.throws(
    () =>
      reviewTask(p.home, p.repo, {
        ...local,
        propose: () => ({ next: "Obsolete" }),
        confirm() {
          p.git("-C", "demo", "commit", "--allow-empty", "-qm", "new");
          return true;
        },
      }),
    /Checkout changed/,
  );
  assert.deepEqual(p.snapshot(), before);
});
