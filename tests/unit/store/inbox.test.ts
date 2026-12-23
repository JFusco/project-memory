import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { fixture } from "../../fixture.ts";
import { permission } from "../../../server/projects/grants.ts";
import {
  learningEpoch,
  setLearning,
} from "../../../server/projects/learning.ts";
import { access, type Store } from "../../../server/store/access.ts";
import { hasInbox, initializeInbox } from "../../../server/store/inbox.ts";
import {
  hasProvenance,
  initializeProvenance,
} from "../../../server/store/provenance.ts";
import { hasProofs, initializeProofs } from "../../../server/store/proof.ts";
import { hasShares, initializeShares } from "../../../server/store/sharing.ts";
import { read } from "../../../server/store/read.ts";
import { selection } from "../../../server/store/selection.ts";
import {
  approveShare,
  revokeShare,
} from "../../../server/lessons/sharing/review.ts";
import { empty, layout, project, sharing } from "../lessons/sharing/fixture.ts";

function inspect(p: ReturnType<typeof sharing>["a"], version: number) {
  function catalog(s: Store) {
    assert.equal(layout(s), version);
    assert.equal(hasInbox(s.db), [8, 9, 10, 11, 12, 13].includes(version));
    assert.equal(hasProofs(s.db), [6, 7, 9, 10, 12, 13].includes(version));
    assert.equal(hasShares(s.db), [7, 10, 13].includes(version));
    assert.equal(hasProvenance(s.db), [11, 12, 13].includes(version));
    assert.equal(learningEpoch(s, p.repo.project), p.context.epoch);
    assert.equal(permission(s, p.context.owner), p.context.grant);
    assert.deepEqual(
      { ...selection(s.db, p.scope) },
      {
        checkpoint: p.source,
        version: p.context.version,
      },
    );
    return s.db
      .prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY name")
      .all();
  }
  const rows = read(p.home, p.repo.project, catalog);
  assert.deepEqual(p.store(catalog), rows);
  return rows;
}

test("inbox installation commutes with proof, approval and first-time revocation", (t) => {
  const { a, b, p, approve, read: hint, expected, revoke } = sharing(t);
  inspect(b, 5);
  inspect(a, 6);
  b.store(({ db }) => {
    initializeInbox(db);
    initializeInbox(db);
    assert.throws(() => initializeShares(db), /Review unavailable/);
  });
  inspect(b, 8);
  assert.equal(b.submit(), "candidate");
  assert.equal(b.verify(), "verified");
  assert.equal(b.submit(), "duplicate");
  a.store(({ db }) => initializeInbox(db));
  assert.deepEqual(inspect(a, 9), inspect(b, 9));
  assert.equal(
    approveShare(p, () => false),
    false,
  );
  inspect(a, 9);
  assert.equal(approve(), true);
  assert.deepEqual(hint(), expected);
  const both = inspect(a, 10);
  assert.equal(revoke(), true);
  assert.deepEqual(hint(), empty);
  // Revocation invalidates any in-flight decision even without a prior grant.
  assert.equal(revokeShare(project(b), b.source, a.repo.project), false);
  assert.deepEqual(inspect(b, 10), both);
  const other = sharing(t);
  assert.equal(other.approve(), true);
  inspect(other.a, 7);
  other.a.store(({ db }) => {
    initializeInbox(db);
    initializeProofs(db);
    initializeShares(db);
  });
  assert.deepEqual(inspect(other.a, 10), both);
  assert.deepEqual(other.read(), other.expected);
});

test("initialization needs a transaction even on a recognized version", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec("PRAGMA user_version=5");
    assert.throws(() => initializeInbox(db), /Inbox unavailable/);
    assert.equal(hasInbox(db), false);
    db.exec("PRAGMA user_version=8");
    assert.throws(() => initializeProvenance(db), /Save unavailable/);
    assert.equal(hasProvenance(db), false);
  } finally {
    db.close();
  }
});

test("associated saves preserve each inbox capability and the order of installation is immaterial", (t) => {
  const { a, b, approve, read: hint, expected, revoke } = sharing(t);
  b.store(({ db }) => {
    assert.throws(() => initializeProvenance(db), /Save unavailable/);
    initializeInbox(db);
    initializeProvenance(db);
    assert.throws(() => initializeShares(db), /Review unavailable/);
  });
  inspect(b, 11);
  assert.equal(b.submit(), "candidate");
  assert.equal(b.verify(), "verified");
  a.store(({ db }) => {
    initializeInbox(db);
    initializeProvenance(db);
  });
  assert.deepEqual(inspect(a, 12), inspect(b, 12));
  assert.equal(approve(), true);
  const final = inspect(a, 13);
  assert.deepEqual(hint(), expected);
  assert.equal(revoke(), true);
  assert.deepEqual(hint(), empty);
  const other = sharing(t);
  other.a.store(({ db }) => initializeInbox(db));
  assert.equal(other.approve(), true);
  inspect(other.a, 10);
  other.a.store(({ db }) => {
    initializeProvenance(db);
    initializeInbox(db);
    initializeProofs(db);
    initializeShares(db);
    initializeProvenance(db);
  });
  assert.deepEqual(inspect(other.a, 13), final);
  assert.deepEqual(other.read(), other.expected);
});

test("reject mismatched versions, unsupported layouts and incomplete inbox catalogs on both paths", (t) => {
  for (const change of [
    "DROP TRIGGER inbox_withdrawn",
    "ALTER TABLE lesson_saved ADD COLUMN extra TEXT",
    "PRAGMA user_version=5",
    "PRAGMA user_version=9",
    "PRAGMA user_version=11",
    "PRAGMA user_version=14",
  ]) {
    const { home, repo } = fixture(t, false);
    access(home, repo.project, (s) => {
      setLearning(s, repo.project, true);
      initializeInbox(s.db);
      s.db.exec(change);
    });
    assert.throws(
      () => read(home, repo.project, layout),
      /Incompatible store/,
      change,
    );
    assert.throws(
      () => access(home, repo.project, layout),
      /Incompatible store/,
      change,
    );
  }
});

test("reads and writes refuse incomplete or mislabeled provenance layouts", (t) => {
  for (const change of [
    "DROP TABLE lesson_provenance",
    "ALTER TABLE lesson_provenance ADD COLUMN extra TEXT",
    "PRAGMA user_version=8",
    "PRAGMA user_version=12",
    "PRAGMA user_version=13",
    "PRAGMA user_version=14",
  ]) {
    const { home, repo } = fixture(t, false);
    access(home, repo.project, (s) => {
      setLearning(s, repo.project, true);
      initializeInbox(s.db);
      initializeProvenance(s.db);
      s.db.exec(change);
    });
    assert.throws(
      () => read(home, repo.project, layout),
      /Incompatible store/,
      change,
    );
    assert.throws(
      () => access(home, repo.project, layout),
      /Incompatible store/,
      change,
    );
  }
});
