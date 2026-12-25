import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { inboxFixture } from "./fixture.ts";
import { decideLesson } from "../../../../server/lessons/inbox/decide.ts";
import { inboxCard } from "../../../../server/lessons/inbox/card.ts";
import {
  reviewPage,
  reviewTargets,
} from "../../../../server/lessons/inbox/review.ts";
import { submitProposal } from "../../../../server/lessons/inbox/submit.ts";
import { identity } from "../../../../server/projects/identity.ts";
import { setProposalWriter } from "../../../../server/projects/proposal-writers.ts";
import { access, type Store } from "../../../../server/store/access.ts";
import { read } from "../../../../server/store/read.ts";

function addDrafts(
  s: Store,
  { origin, raw }: ReturnType<typeof inboxFixture>,
  count: number,
) {
  const { revision, stamp } = origin;
  const { now } = s;
  const insert = s.db
    .prepare(`INSERT INTO lesson_pending(writer_stamp,duplicate_key,revision,created,token,version,operation,symptom,problem,fix,"check")
 VALUES(?,?,?,?,?,?,?,?,?,?,?)`);
  for (let i = 1; i <= count; i++) {
    const { key, card } = inboxCard(origin, {
      ...raw,
      fix: raw.fix + " " + i,
    })!;
    insert.run(
      stamp,
      key,
      revision,
      now - i,
      randomUUID(),
      card.version,
      card.operation,
      card.symptom,
      card.problem,
      card.fix,
      card.check,
    );
  }
}

test("page only displayable saves and reject decisions against stale or changed content", (t) => {
  const fixture = inboxFixture(t);
  const { origin, home, host, raw } = fixture;
  const { project, revision } = origin;
  const now = Date.now();
  const empty = { items: [], withheld: 0, full: false, more: false };
  const page = (index: number) =>
    read(
      home,
      project,
      (s) => reviewPage(s, origin, revision, "saved", index),
      now,
    );
  assert.deepEqual(page(0), empty);
  for (const index of [-1, 0.5, Number.MAX_SAFE_INTEGER, NaN])
    assert.throws(() => page(index), /Review unavailable/);
  assert.equal(
    submitProposal(origin, raw, host, () => now),
    "accepted",
  );
  access(
    home,
    project,
    (s) => {
      addDrafts(s, fixture, 23);
      const totals = (kind: "pending" | "saved") =>
        reviewTargets(s, origin, revision, kind, 1, true)?.totals;
      for (const kind of ["pending", "saved"] as const)
        assert.deepEqual(totals(kind), { pending: 24, saved: 0 });
      const first = reviewPage(s, origin, revision, "pending", 0);
      assert.equal(first.items.length, 20);
      assert.equal(first.more, true);
      assert.equal(
        reviewPage(s, origin, revision, "pending", 1).items.length,
        4,
      );
      for (let i = 0; i < 24; i++) {
        const { ref, problem, fix, check } = reviewPage(
          s,
          origin,
          revision,
          "pending",
          0,
        ).items[0];
        if (i === 1) {
          // The same draft moved up one position after its neighbor was saved.
          assert.equal(fix, first.items[1].fix);
          assert.equal(
            decideLesson(
              s,
              origin,
              revision,
              "pending",
              0,
              first.items[1].ref,
              { action: "dismiss" },
            ),
            "stale",
          );
        }
        assert.equal(
          decideLesson(s, origin, revision, "pending", 0, ref, {
            action: "save",
            problem,
            fix,
            check,
          }),
          "done",
        );
      }
      assert.deepEqual(reviewPage(s, origin, revision, "pending", 0), empty);
      for (const kind of ["pending", "saved"] as const)
        assert.deepEqual(totals(kind), { pending: 0, saved: 24 });
    },
    false,
    now,
  );
  const before = page(0);
  assert.equal(before.items.length, 20);
  assert.ok(before.items.every((entry) => entry.blocked === false));
  assert.equal(before.more, true);
  const tail = page(1);
  assert.equal(tail.items.length, 4);
  assert.equal(tail.more, false);
  assert.deepEqual(page(2), empty);
  access(
    home,
    project,
    ({ db }) => {
      db.prepare(
        "UPDATE lesson_saved SET fix='Discarded the cursor' WHERE fix=?",
      ).run(before.items[0].fix);
      db.prepare(
        "UPDATE lesson_saved SET version=9223372036854775807 WHERE fix=?",
      ).run(before.items[1].fix);
      db.prepare(
        "UPDATE lesson_saved SET version=-9223372036854775808 WHERE fix=?",
      ).run(before.items[2].fix);
    },
    false,
    now,
  );
  const snapshot = () =>
    readdirSync(home)
      .sort()
      .map((f) => [f, readFileSync(join(home, f))]);
  const files = snapshot();
  const after = page(0);
  assert.equal(after.withheld, 3);
  for (const kind of ["pending", "saved"] as const) {
    const totals = read(
      home,
      project,
      (s) => reviewTargets(s, origin, revision, kind, 1, true)?.totals,
      now,
    );
    assert.deepEqual(totals, { pending: 0, saved: 21 });
  }
  assert.equal(after.items.length, 20);
  assert.equal(after.more, true);
  const next = page(1);
  assert.equal(next.items.length, 1);
  assert.equal(next.withheld, 3);
  assert.deepEqual(
    [...after.items, ...next.items].map((item) => item.fix),
    [...before.items.slice(3), ...tail.items].map((item) => item.fix),
  );
  assert.ok(!JSON.stringify(after).includes("Discarded"));
  assert.deepEqual(snapshot(), files);
  access(
    home,
    project,
    (s) => {
      const forget = (ref: string) =>
        decideLesson(s, origin, revision, "saved", 0, ref, {
          action: "forget",
        });
      for (const item of before.items.slice(0, 3))
        assert.equal(forget(item.ref), "stale");
      assert.equal(forget(after.items[0].ref), "done");
      assert.equal(forget(after.items[0].ref), "stale");
      assert.equal(forget(after.items[1].ref), "stale");
      const moved = reviewPage(s, origin, revision, "saved", 0).items[0];
      assert.equal(moved.fix, after.items[1].fix);
      assert.notEqual(moved.ref, after.items[1].ref);
    },
    false,
    now,
  );
  assert.equal(page(0).more, false);
});

test("rotating a silent writer invalidates a dismissal and a fresh decision still suppresses retries for 30 days", (t) => {
  const { origin, home, host, raw } = inboxFixture(t);
  const { project, revision } = origin;
  const other: typeof origin = {
    ...origin,
    agent: "codex",
    stamp: randomUUID(),
  };
  const now = Date.now();
  assert.equal(
    submitProposal(
      origin,
      raw,
      {
        ...host,
        initial: () => ({ ...host.initial()!, writers: [origin, other] }),
      },
      () => now,
    ),
    "accepted",
  );
  access(
    home,
    project,
    (s) => {
      const current = () =>
        reviewPage(s, origin, revision, "pending", 0).items[0];
      const dismiss = (ref: string) =>
        decideLesson(s, origin, revision, "pending", 0, ref, {
          action: "dismiss",
        });
      const before = current();
      other.stamp = setProposalWriter(s, other, true)!;
      assert.equal(dismiss(before.ref), "stale");
      const fresh = current();
      assert.equal(dismiss(fresh.ref), "done");
      assert.equal(dismiss(fresh.ref), "stale");
      assert.equal(current(), undefined);
    },
    false,
    now,
  );
  const retry = (time: number) =>
    submitProposal(other, raw, { ...host, current: () => other }, () => time);
  const count = () =>
    read(
      home,
      project,
      (s) => s.db.prepare("SELECT count(*) n FROM lesson_pending").get()?.n,
    );
  const end = now + 30 * 86400000;
  assert.equal(retry(end - 1), "accepted");
  assert.equal(count(), 0);
  assert.equal(retry(end), "accepted");
  assert.equal(count(), 1);
});

test("a failed save rolls back the insertion and every pending copy", (t) => {
  const { origin, home, host, raw } = inboxFixture(t);
  const { project, revision } = origin;
  assert.equal(submitProposal(origin, raw, host), "accepted");
  const pending = () =>
    read(home, project, (s) => reviewPage(s, origin, revision, "pending", 0));
  const before = pending();
  const { ref, problem, fix, check } = before.items[0];
  assert.throws(
    () =>
      access(home, project, (s) => {
        s.db.exec(
          "CREATE TEMP TRIGGER interrupt BEFORE DELETE ON lesson_pending BEGIN SELECT RAISE(ABORT,'Interrupted'); END",
        );
        decideLesson(s, origin, revision, "pending", 0, ref, {
          action: "save",
          problem,
          fix,
          check,
        });
      }),
    /Interrupted/,
  );
  assert.deepEqual(pending(), before);
  const saved = read(home, project, (s) =>
    reviewPage(s, origin, revision, "saved", 0),
  );
  assert.deepEqual(saved.items, []);
});

test("an edited save suppresses the original from another writer on a later revision even at capacity", (t) => {
  const fixture = inboxFixture(t);
  const { home, origin, raw, host, git } = fixture;
  const { project, revision } = origin;
  const now = Date.now();
  assert.equal(
    submitProposal(origin, raw, host, () => now),
    "accepted",
  );
  const fix = "Follow the cursor through every page";
  const peer = { ...origin, agent: "codex" };
  const stamp = access(
    home,
    project,
    (s) => {
      const [item] = reviewPage(s, origin, revision, "pending", 0).items;
      assert.equal(
        decideLesson(s, origin, revision, "pending", 0, item.ref, {
          action: "save",
          problem: raw.problem,
          fix,
          check: raw.check,
        }),
        "done",
      );
      addDrafts(s, fixture, 200);
      return setProposalWriter(s, peer, true)!;
    },
    false,
    now,
  );
  git("-C", origin.root, "commit", "--allow-empty", "-qm", "later");
  const later = { ...peer, stamp, revision: identity(origin.root).revision };
  assert.notEqual(later.revision, revision);
  const submit = (fix: string) =>
    submitProposal(
      later,
      { ...raw, fix },
      { ...host, current: () => later },
      () => now,
    );
  const snapshot = () =>
    read(
      home,
      project,
      (s) => ({
        full: reviewPage(s, later, later.revision, "pending", 0).full,
        pending: s.db
          .prepare("SELECT token FROM lesson_pending ORDER BY token")
          .all(),
        saved: reviewPage(s, later, later.revision, "saved", 0).items,
      }),
      now,
    );
  const before = snapshot();
  assert.equal(before.full, true);
  assert.equal(before.pending.length, 200);
  assert.deepEqual(
    before.saved.map((item) => item.fix),
    [fix],
  );
  assert.equal(submit(raw.fix), "accepted");
  assert.equal(submit("Retry with another continuation marker"), "full");
  assert.deepEqual(snapshot(), before);
});

test("a withheld copy blocks only its visible group without changing the reference or page", (t) => {
  const fixture = inboxFixture(t);
  const { origin, raw, home, host } = fixture;
  const { project, revision } = origin;
  const peer = { ...origin, agent: "codex", stamp: randomUUID() };
  const now = Date.now();
  const initial = () => ({ ...host.initial()!, writers: [origin, peer] });
  assert.equal(
    submitProposal(origin, raw, { ...host, initial }, () => now),
    "accepted",
  );
  access(home, project, (s) => addDrafts(s, fixture, 20), false, now);
  const page = (index: number, time = now) =>
    read(
      home,
      project,
      (s) => reviewPage(s, origin, revision, "pending", index),
      time,
    );
  const first = page(0);
  const tail = page(1);
  assert.equal(first.items.length, 20);
  assert.equal(first.more, true);
  assert.equal(tail.items.length, 1);
  assert.equal(tail.items[0].fix, raw.fix);
  assert.equal(tail.items[0].blocked, false);
  const blocked = { ...tail, items: [{ ...tail.items[0], blocked: true }] };
  assert.equal(
    submitProposal(peer, raw, { current: () => peer, initial }, () => now + 1),
    "accepted",
  );
  assert.deepEqual(page(0), first);
  assert.deepEqual(page(1), blocked);
  const together = page(1, now + 1);
  const pendingTotal = () =>
    read(
      home,
      project,
      (s) =>
        reviewTargets(s, origin, revision, "saved", 0, true)?.totals?.pending,
      now + 1,
    );
  assert.equal(pendingTotal(), 21);
  assert.equal(together.items.length, 1);
  assert.equal(together.more, false);
  assert.equal(together.items[0].blocked, false);
  assert.deepEqual(together.items[0].agents, ["claude", "codex"]);
  assert.notEqual(together.items[0].ref, tail.items[0].ref);
  access(
    home,
    project,
    ({ db }) => {
      db.prepare(
        "UPDATE lesson_pending SET fix='Withheld text' WHERE writer_stamp=?",
      ).run(peer.stamp);
    },
    false,
    now + 1,
  );
  assert.deepEqual(page(0, now + 1), { ...first, withheld: 1 });
  assert.deepEqual(page(1, now + 1), { ...blocked, withheld: 1 });
  assert.equal(page(2, now + 1).items.length, 0);
  assert.equal(pendingTotal(), 21);
  // A read sees expired rows until ordinary maintenance runs. It must neither
  // block a current copy nor itself delete a stale one.
  const expires = now + 1;
  access(
    home,
    project,
    ({ db }) => {
      db.prepare(
        "UPDATE lesson_pending SET created=? WHERE writer_stamp=?",
      ).run(expires - 30 * 86400000, peer.stamp);
    },
    false,
    expires,
  );
  assert.deepEqual(page(1, expires), tail);
  assert.equal(
    read(
      home,
      project,
      ({ db }) =>
        db
          .prepare("SELECT count(*) n FROM lesson_pending WHERE writer_stamp=?")
          .get(peer.stamp)?.n,
      expires,
    ),
    1,
  );
});

test("saving rolls back if an unreviewed token replaces a matching copy before deletion", (t) => {
  const { origin, home, host, raw } = inboxFixture(t);
  const { project, revision } = origin;
  assert.equal(submitProposal(origin, raw, host), "accepted");
  const list = () =>
    read(home, project, (s) => reviewPage(s, origin, revision, "pending", 0));
  const before = list();
  const { ref, problem, fix, check } = before.items[0];
  assert.throws(
    () =>
      access(home, project, (s) => {
        s.db
          .exec(`CREATE TEMP TRIGGER replace_copy AFTER INSERT ON lesson_saved BEGIN
      UPDATE lesson_pending SET token='00000000-0000-4000-8000-000000000000';
    END`);
        decideLesson(s, origin, revision, "pending", 0, ref, {
          action: "save",
          problem,
          fix,
          check,
        });
      }),
    /Stale proposal/,
  );
  assert.deepEqual(list(), before);
  assert.deepEqual(
    read(
      home,
      project,
      (s) => reviewPage(s, origin, revision, "saved", 0).items,
    ),
    [],
  );
});

test("an invalid pending inbox leaves the saved page readable without fabricating a pending count", (t) => {
  const f = inboxFixture(t);
  const { home, origin, raw, host } = f;
  assert.equal(submitProposal(origin, raw, host), "accepted");
  access(home, origin.project, (s) => {
    addDrafts(s, f, 200);
    const view = reviewTargets(s, origin, origin.revision, "saved", 0, true);
    assert.deepEqual(view?.totals, { pending: null, saved: 0 });
    assert.throws(
      () => reviewTargets(s, origin, origin.revision, "pending", 0, true),
      /Invalid inbox/,
    );
  });
});
