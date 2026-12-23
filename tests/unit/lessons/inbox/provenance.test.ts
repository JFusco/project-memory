import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test, type TestContext } from "node:test";
import {
  decideLesson,
  type LessonChoice,
} from "../../../../server/lessons/inbox/decide.ts";
import {
  inventoryClaim,
  inventoryHintClaim,
  savedProvenance,
} from "../../../../server/lessons/inbox/provenance.ts";
import {
  reviewTargets,
  type ReviewKind,
} from "../../../../server/lessons/inbox/review.ts";
import { submitProposal } from "../../../../server/lessons/inbox/submit.ts";
import { checkoutIdentity } from "../../../../server/projects/checkout.ts";
import { digest } from "../../../../server/projects/identity.ts";
import { setLearning } from "../../../../server/projects/learning.ts";
import { setProposalWriter } from "../../../../server/projects/proposal-writers.ts";
import { access, type Store } from "../../../../server/store/access.ts";
import { read } from "../../../../server/store/read.ts";
import { inboxFixture } from "./fixture.ts";

const draft = {
  version: 1,
  operation: "test",
  symptom: "incomplete-result",
  problem: "Counted only top level test files",
  fix: "Include nested suites in the search",
  check: "Compared the inventory against all tracked test files",
};
const edit = {
  action: "save",
  problem: draft.problem,
  fix: "Search recursively for nested test files",
  check: draft.check,
} as const;
const associated = { ...edit, claim: inventoryClaim } as const;

function proposals(t: TestContext, agent = "codex") {
  const { origin, host } = inboxFixture(t);
  const { home, project, revision } = origin;
  const peer = { ...origin, agent, stamp: randomUUID() };
  const submit = () => {
    for (const writer of [peer, origin]) {
      assert.equal(
        submitProposal(writer, draft, {
          current: () => writer,
          initial: () => ({ ...host.initial()!, writers: [origin, peer] }),
        }),
        "accepted",
      );
    }
  };
  submit();
  const inspect = <T>(fn: (s: Store) => T) => read(home, project, fn);
  const write = <T>(fn: (s: Store) => T) => access(home, project, fn);
  const targets = (s: Store, kind: ReviewKind) =>
    reviewTargets(s, origin, revision, kind, 0)!.targets;
  const save = (
    s: Store,
    choice: Extract<LessonChoice, { action: "save" }> = associated,
  ) =>
    decideLesson(
      s,
      origin,
      revision,
      "pending",
      0,
      targets(s, "pending")[0].item.ref,
      choice,
    );
  const saved = (s: Store) => {
    const [{ item, token }] = targets(s, "saved");
    assert.equal(item.fix, edit.fix);
    assert.deepEqual(item.agents, []);
    assert.equal(item.sameRevision, null);
    return { item, token, provenance: savedProvenance(s, origin, token) };
  };
  const forget = (s: Store) => {
    const { item } = saved(s);
    assert.equal(
      decideLesson(s, origin, revision, "saved", 0, item.ref, {
        action: "forget",
      }),
      "done",
    );
    assert.deepEqual(targets(s, "saved"), []);
  };
  return { origin, peer, submit, inspect, write, targets, save, saved, forget };
}

const version = ({ db }: Store) =>
  db.prepare("PRAGMA user_version").get()?.user_version;
const count = ({ db }: Store) =>
  db.prepare("SELECT COUNT(*) n FROM lesson_provenance").get()?.n;

test("a mixed group cannot grant hints to an unsupported contributor", (t) => {
  const { write, save, inspect, targets } = proposals(t, "cursor");
  assert.equal(
    write((s) => save(s, { ...edit, claim: inventoryHintClaim })),
    "invalid-edit",
  );
  assert.deepEqual(
    inspect((s) => targets(s, "saved")),
    [],
  );
  assert.deepEqual(
    inspect((s) => targets(s, "pending")[0].item.agents),
    ["claude", "cursor"],
  );
  assert.equal(write(save), "done");
});

test("edited associated save retains exactly the contributors, never their original prose or pending tokens", (t) => {
  const { origin, peer, submit, inspect, write, targets, save, saved, forget } =
    proposals(t);
  const pending = inspect((s) => targets(s, "pending")[0].group!);
  assert.equal(write(save), "done");
  const after = inspect(saved);
  assert.deepEqual(after.provenance, {
    claim: "node-test-inventory/v1",
    checkoutId: checkoutIdentity(origin.root).checkoutId,
    contributors: [origin, peer].map(
      ({ agent, provider, stamp, revision }) => ({
        agent,
        provider,
        stamp,
        revision,
      }),
    ),
  });
  assert.equal(inspect(version), 11);
  const row = inspect(({ db }) =>
    JSON.stringify(db.prepare("SELECT * FROM lesson_provenance").get()),
  );
  assert.equal(row.includes(draft.fix), false);
  for (const copy of pending.members)
    assert.equal(row.includes(copy.token), false);
  for (const secret of [
    origin.stamp,
    peer.stamp,
    origin.revision,
    after.token,
    inventoryClaim,
  ])
    assert.equal(JSON.stringify(after.item).includes(secret), false);
  submit();
  assert.deepEqual(
    inspect((s) => targets(s, "pending")),
    [],
  );
  write((s) => setProposalWriter(s, peer, false));
  assert.deepEqual(inspect(saved), { ...after, provenance: null });
  const next = write((s) => setProposalWriter(s, peer, true));
  assert.notEqual(next, peer.stamp);
  assert.deepEqual(inspect(saved), { ...after, provenance: null });
  write(forget);
  assert.equal(inspect(count), 0);
});

test("read and unassociated save retain the old layout, and a failed association rolls back all changes", (t) => {
  const { inspect, write, submit, save, targets, saved, forget } = proposals(t);
  assert.equal(
    write((s) => save(s, edit)),
    "done",
  );
  assert.equal(inspect(saved).provenance, undefined);
  assert.equal(inspect(version), 8);
  write(forget);
  submit();
  const before = inspect((s) => targets(s, "pending"));
  assert.throws(
    () =>
      write((s) => {
        assert.equal(save(s), "done");
        assert.equal(count(s), 1);
        assert.deepEqual(targets(s, "pending"), []);
        throw Error("Interrupted save");
      }),
    /Interrupted save/,
  );
  assert.equal(inspect(version), 8);
  assert.deepEqual(
    inspect((s) => targets(s, "saved")),
    [],
  );
  assert.deepEqual(
    inspect((s) => targets(s, "pending")),
    before,
  );
  assert.equal(write(save), "done");
  assert.ok(inspect(saved).provenance);
});

test("an ineligible final signal or a group with different revisions cannot acquire an association", (t) => {
  const { write, save, peer, saved } = proposals(t);
  write((s) => {
    const wrong = { ...associated, operation: "query" };
    assert.equal(save(s, wrong), "invalid-edit");
    s.db
      .prepare("UPDATE lesson_pending SET revision=? WHERE writer_stamp=?")
      .run("0".repeat(40), peer.stamp);
    assert.equal(save(s), "invalid-edit");
    assert.equal(save(s, edit), "done");
    assert.equal(saved(s).provenance, undefined);
    assert.equal(version(s), 8);
  });
});

test("damaging an association never changes list positions or prevents explicit forgetting", (t) => {
  const { write, save, saved, forget } = proposals(t);
  write((s) => {
    assert.equal(save(s), "done");
    const original = saved(s);
    const encoded = String(
      s.db.prepare("SELECT contributors FROM lesson_provenance").get()!
        .contributors,
    );
    const [first, second] = JSON.parse(encoded);
    for (const [column, value] of [
      ["contributors", JSON.stringify([first])],
      ["contributors", JSON.stringify([second, first])],
      ["contributors", JSON.stringify([first, first])],
      [
        "contributors",
        JSON.stringify([first, [...second.slice(0, 3), "f".repeat(40)]]),
      ],
      ["contributors", encoded + "\0more"],
      ["contributors", "x".repeat(65536)],
      ["checkout_id", "0".repeat(64)],
      ["claim", "node-test-inventory/v2"],
      ["claim", inventoryHintClaim],
      ["checksum", "0".repeat(64)],
    ]) {
      s.db.exec("SAVEPOINT damage");
      s.db.prepare(`UPDATE lesson_provenance SET ${column}=?`).run(value);
      assert.deepEqual(saved(s), { ...original, provenance: null });
      forget(s);
      assert.equal(count(s), 0);
      s.db.exec("ROLLBACK TO damage; RELEASE damage");
    }
    assert.deepEqual(saved(s), original);
    s.db.exec("DELETE FROM lesson_provenance");
    assert.deepEqual(saved(s), { ...original, provenance: undefined });
    forget(s);
  });
});

test("identical re-save rejects transplanted evidence, and withdrawal erases provenance", (t) => {
  const { write, inspect, submit, save, origin, saved, forget } = proposals(t);
  assert.equal(write(save), "done");
  const { token } = inspect(saved);
  const first = inspect(({ db }) =>
    db.prepare("SELECT * FROM lesson_provenance").get()!,
  );
  write(forget);
  assert.equal(inspect(count), 0);
  submit();
  assert.equal(write(save), "done");
  write((s) => {
    const replacement = saved(s);
    assert.notEqual(replacement.token, token);
    assert.ok(replacement.provenance);
    s.db
      .prepare(
        "UPDATE lesson_provenance SET claim=?,checkout_id=?,contributors=?,checksum=?",
      )
      .run(first.claim, first.checkout_id, first.contributors, first.checksum);
    assert.deepEqual(saved(s), { ...replacement, provenance: null });
    setLearning(s, origin.project, false);
    assert.equal(count(s), 0);
  });
});

test("a matching checksum alone cannot authorize malformed, duplicate, mixed or out-of-scope contributors", (t) => {
  const { write, save, saved, forget, origin } = proposals(t);
  const { project, epoch, tree, root } = origin;
  write((s) => {
    assert.equal(save(s), "done");
    const original = saved(s);
    const { token, provenance } = original;
    assert.ok(provenance);
    const { checkoutId, claim, contributors } = provenance;
    const [one, two] = contributors.map(
      ({ agent, provider, stamp, revision }) => [
        agent,
        provider,
        stamp,
        revision,
      ],
    );
    const replace = (encoded: string) => {
      const checksum = digest(
        JSON.stringify([
          "private-provenance-v1",
          token,
          project,
          epoch,
          tree,
          root,
          checkoutId,
          claim,
          encoded,
        ]),
      );
      s.db
        .prepare("UPDATE lesson_provenance SET contributors=?,checksum=?")
        .run(encoded, checksum);
    };
    for (const encoded of [
      "[",
      "[]",
      JSON.stringify([one, one]),
      JSON.stringify([two, one]),
      JSON.stringify([one, [...two, "unexpected"]]),
      JSON.stringify([one, [...two.slice(0, 3), "0".repeat(40)]]),
      JSON.stringify([[one[0], one[1], two[2], one[3]]]),
      JSON.stringify([["packaged-verifier", ...one.slice(1)]]),
    ]) {
      replace(encoded);
      assert.deepEqual(saved(s), { ...original, provenance: null });
    }
    replace(JSON.stringify([one, two]));
    assert.deepEqual(saved(s), original);
    forget(s);
  });
});
