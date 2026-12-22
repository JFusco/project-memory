import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { dismissProposal } from "../../../server/lessons/inbox/dismiss.ts";
import { submitProposal } from "../../../server/lessons/inbox/submit.ts";
import { permission, setPermission } from "../../../server/projects/grants.ts";
import {
  learningEpoch,
  setLearning,
} from "../../../server/projects/learning.ts";
import {
  initialWriters,
  setProposalWriter,
  writerSerial,
} from "../../../server/projects/proposal-writers.ts";
import { access, type Store } from "../../../server/store/access.ts";
import { hasInbox, initializeInbox } from "../../../server/store/inbox.ts";
import { inboxFixture } from "../lessons/inbox/fixture.ts";

function pending({ db }: Store) {
  return db
    .prepare("SELECT writer_stamp FROM lesson_pending ORDER BY rowid")
    .all()
    .map((r) => r.writer_stamp);
}

test("task grants cannot bootstrap or replace a proposal approval", (t) => {
  const { home, origin, raw, host } = inboxFixture(t);
  const { project } = origin;
  const taskOnly = access(home, project, (s) => {
    setPermission(s, origin, true);
    return { ...origin, stamp: permission(s, origin)! };
  });
  const current = () => taskOnly;
  assert.equal(
    submitProposal(taskOnly, raw, { current, initial: () => undefined }),
    "unavailable",
  );
  assert.equal(
    submitProposal(taskOnly, raw, { ...host, current }),
    "unavailable",
  );
  access(home, project, (s) => {
    assert.equal(hasInbox(s.db), false);
    assert.throws(
      () => setProposalWriter(s, origin, true),
      /Approval unavailable/,
    );
    setPermission(s, origin, false);
  });
  assert.equal(submitProposal(origin, raw, host), "accepted");
  const rotated = access(home, project, (s) => {
    assert.equal(permission(s, origin), undefined);
    const serial = writerSerial(s, origin);
    assert.ok(serial);
    setPermission(s, origin, true);
    const before = permission(s, origin);
    setPermission(s, origin, true);
    const stamp = permission(s, origin)!;
    assert.ok(before && stamp && before !== stamp);
    assert.equal(writerSerial(s, origin), serial);
    return { ...origin, stamp };
  });
  assert.equal(
    submitProposal(rotated, raw, { ...host, current: () => rotated }),
    "unavailable",
  );
  access(home, project, (s) => {
    setPermission(s, origin, false);
    assert.ok(writerSerial(s, origin));
    assert.deepEqual(pending(s), [origin.stamp]);
  });
});

test("first approval requires a unique complete roster for this checkout, revision and consent", (t) => {
  const { home, origin, host, init, git } = inboxFixture(t);
  const { project } = origin;
  const other = init("other");
  const roster = host.initial()!;
  access(home, project, (s) => {
    for (const patch of [
      { home: other.root },
      { epoch: "" },
      { stamp: "" },
      { stamp: "bad" },
      { agent: "manual" },
      { provider: "bad name" },
      { agent: "cursor", provider: "Auto" },
      { agent: "grok-build", provider: "router" },
      { root: other.root, tree: other.tree },
    ]) {
      const bad = { ...origin, ...patch };
      assert.throws(
        () => initialWriters(s, bad, { ...bad, writers: [bad] }),
        /Approval unavailable|Checkout changed/,
      );
    }
    for (const patch of [
      { home: other.root },
      { project: other.project },
      { epoch: randomUUID() },
      { writers: [] },
      { writers: [origin, { ...origin, stamp: randomUUID() }] },
      { writers: [origin, { ...origin, agent: "codex" }] },
      {
        writers: [
          origin,
          { ...origin, agent: "cursor", provider: "auto", stamp: randomUUID() },
        ],
      },
    ]) {
      assert.throws(
        () => initialWriters(s, origin, { ...roster, ...patch }),
        /approval/i,
      );
    }
    git("-C", "demo", "commit", "--allow-empty", "-qm", "changed");
    assert.throws(
      () => initialWriters(s, origin, roster),
      /Approval unavailable/,
    );
    assert.equal(hasInbox(s.db), false);
  });
});

test("a reserved installation freezes the approval snapshot and cannot be reused", (t) => {
  const { home, origin } = inboxFixture(t);
  access(home, origin.project, (s) => {
    const copy = { ...origin };
    const install = initialWriters(s, origin, { ...origin, writers: [copy] });
    copy.stamp = randomUUID();
    assert.throws(install, /Approval unavailable/);
    initializeInbox(s.db);
    install();
    assert.ok(writerSerial(s, origin));
    assert.equal(writerSerial(s, copy), undefined);
    setProposalWriter(s, origin, false);
    assert.throws(install, /Approval unavailable/);
  });
});

test("replacement and revoke retire only the affected copies and last covered dismissal", (t) => {
  const { home, origin, raw, host } = inboxFixture(t);
  const { project } = origin;
  const second = { ...origin, agent: "codex", stamp: randomUUID() };
  const silent = { ...origin, agent: "grok", stamp: randomUUID() };
  const initial = () => ({ ...origin, writers: [origin, second, silent] });
  const both = (card: typeof raw) => {
    assert.equal(
      submitProposal(origin, card, { ...host, initial }),
      "accepted",
    );
    assert.equal(
      submitProposal(second, card, { ...host, current: () => second }),
      "accepted",
    );
  };
  both(raw);
  const token = access(home, project, (s) => {
    assert.deepEqual(pending(s), [origin.stamp, second.stamp]);
    return s.db.prepare("SELECT token FROM lesson_pending LIMIT 1").get()!
      .token as string;
  });
  assert.equal(dismissProposal(origin, token), true);
  both({ ...raw, problem: "Missed the final batch of items" });
  const replacement = access(home, project, (s) => {
    const marker = s.db.prepare("SELECT through_serial FROM lesson_dismissals");
    const covered = writerSerial(s, silent)!;
    assert.ok(covered);
    assert.equal(marker.get()?.through_serial, covered);
    setPermission(s, origin, true);
    const grant = permission(s, origin);
    const fresh = { ...origin, stamp: setProposalWriter(s, origin, true)! };
    assert.notEqual(fresh.stamp, origin.stamp);
    assert.equal(writerSerial(s, origin), undefined);
    assert.ok(writerSerial(s, fresh)! > covered);
    assert.deepEqual(pending(s), [second.stamp]);
    setProposalWriter(s, second, false);
    assert.deepEqual(pending(s), []);
    assert.equal(marker.get()?.through_serial, covered);
    setProposalWriter(s, silent, false);
    assert.equal(marker.get(), undefined);
    assert.ok(grant);
    assert.equal(permission(s, origin), grant);
    return fresh;
  });
  assert.equal(
    submitProposal(origin, raw, { ...host, initial }),
    "unavailable",
  );
  assert.equal(
    submitProposal(replacement, raw, { ...host, current: () => replacement }),
    "accepted",
  );
  const regrant = access(home, project, (s) => {
    const stamp = setProposalWriter(s, second, true)!;
    assert.notEqual(stamp, second.stamp);
    assert.deepEqual(pending(s), [replacement.stamp]);
    return { ...second, stamp };
  });
  assert.equal(
    submitProposal(second, raw, { initial, current: () => second }),
    "unavailable",
  );
  assert.equal(
    submitProposal(regrant, raw, { initial, current: () => regrant }),
    "accepted",
  );
});

test("an empty installed roster stays authoritative on revoke and consent renewal", (t) => {
  const { home, origin, host, raw } = inboxFixture(t);
  const { project } = origin;
  assert.equal(submitProposal(origin, raw, host), "accepted");
  access(home, project, (s) => {
    for (const agent of ["cursor", "grok-build"]) {
      assert.throws(
        () =>
          setProposalWriter(s, { ...origin, agent, provider: "default" }, true),
        /Approval unavailable/,
      );
    }
    setProposalWriter(s, origin, false);
  });
  assert.equal(submitProposal(origin, raw, host), "unavailable");
  const renewed = access(home, project, (s) => {
    setLearning(s, project, false);
    setLearning(s, project, true);
    assert.throws(
      () => setProposalWriter(s, origin, true),
      /Approval unavailable/,
    );
    return { ...origin, epoch: learningEpoch(s, project)! };
  });
  assert.equal(submitProposal(origin, raw, host), "unavailable");
  const initial = () => ({ ...renewed, writers: [renewed] });
  assert.equal(
    submitProposal(renewed, raw, { initial, current: () => renewed }),
    "unavailable",
  );
  const fresh = access(home, project, (s) => ({
    ...renewed,
    stamp: setProposalWriter(s, renewed, true)!,
  }));
  assert.equal(
    submitProposal(fresh, raw, { initial, current: () => fresh }),
    "accepted",
  );
});
