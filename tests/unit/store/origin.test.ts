import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { constants, DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { inboxCard } from "../../../server/lessons/inbox/card.ts";
import { insertPrivateLesson } from "../../../server/lessons/inbox/save.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { access } from "../../../server/store/access.ts";
import { storeFile } from "../../../server/store/file.ts";
import { initializeInbox } from "../../../server/store/inbox.ts";
import { hasOrigin, initializeOrigin } from "../../../server/store/origin.ts";
import { read } from "../../../server/store/read.ts";
import { inboxFixture } from "../lessons/inbox/fixture.ts";

test("installing origin never relabels older saves or changes the inbox version", (t) => {
  const { home, repo, origin, raw } = inboxFixture(t);
  const { project } = repo;
  const token = access(home, project, (s) => {
    initializeInbox(s.db);
    const { key, card } = inboxCard(origin, raw)!;
    return insertPrivateLesson(s, origin, key, card);
  });
  const saved = (db: DatabaseSync) =>
    db.prepare("SELECT * FROM lesson_saved WHERE token=?").get(token);
  const lesson = read(home, project, ({ db }) => saved(db));
  assert.equal(lesson?.fix, raw.fix);
  const { file } = storeFile(home, project, false);
  const before = readFileSync(file);
  assert.equal(
    read(home, project, ({ db }) => hasOrigin(db)),
    false,
  );
  assert.deepEqual(readFileSync(file), before);
  access(home, project, ({ db }) => {
    initializeOrigin(db);
    initializeOrigin(db);
  });
  read(home, project, ({ db }) => {
    assert.ok(hasOrigin(db));
    assert.equal(db.prepare("PRAGMA user_version").get()?.user_version, 8);
    assert.deepEqual(saved(db), lesson);
    assert.equal(db.prepare("SELECT 1 FROM lesson_origin").get(), undefined);
  });
});

test("a denied final DDL statement leaves the open transaction usable with no partial extension", (t) => {
  const { home, repo } = inboxFixture(t);
  access(home, repo.project, ({ db }) => {
    assert.throws(() => initializeOrigin(db), /Origin unavailable/);
    initializeInbox(db);
    db.setAuthorizer((action) =>
      action === constants.SQLITE_CREATE_TRIGGER
        ? constants.SQLITE_DENY
        : constants.SQLITE_OK,
    );
    assert.throws(() => initializeOrigin(db), /not authorized/);
    db.setAuthorizer(null);
    assert.equal(db.isTransaction, true);
    assert.equal(
      db
        .prepare(
          "SELECT 1 FROM sqlite_schema WHERE name IN ('lesson_origin','lesson_suppression','origin_withdrawn')",
        )
        .get(),
      undefined,
    );
  });
  assert.equal(
    read(home, repo.project, ({ db }) => hasOrigin(db)),
    false,
  );
  assert.throws(
    () =>
      access(home, repo.project, ({ db }) => {
        initializeOrigin(db);
        throw Error("Interrupted save");
      }),
    /Interrupted save/,
  );
  assert.equal(
    read(home, repo.project, ({ db }) => hasOrigin(db)),
    false,
  );
  access(home, repo.project, ({ db }) => initializeOrigin(db));
  assert.equal(
    read(home, repo.project, ({ db }) => hasOrigin(db)),
    true,
  );
});

test("an incomplete or altered origin catalog is rejected without repair", (t) => {
  const { home, repo } = inboxFixture(t);
  const { project } = repo;
  const { file } = storeFile(home, project, false);
  access(home, project, ({ db }) => {
    initializeInbox(db);
    initializeOrigin(db);
  });
  const known = readFileSync(file);
  for (const sql of [
    "DROP TRIGGER origin_withdrawn",
    "DROP TABLE lesson_origin",
    "DROP TABLE lesson_suppression",
    "ALTER TABLE lesson_suppression ADD COLUMN text TEXT",
    "CREATE INDEX origin_receipts ON lesson_origin(receipt)",
  ]) {
    writeFileSync(file, known);
    const db = new DatabaseSync(file);
    try {
      assert.throws(() => initializeOrigin(db), /Origin unavailable/);
      db.exec(sql);
    } finally {
      db.close();
    }
    const damaged = readFileSync(file);
    assert.throws(
      () => read(home, project, () => assert.fail()),
      /Incompatible store/,
    );
    assert.throws(
      () => access(home, project, () => assert.fail()),
      /Incompatible store/,
    );
    assert.deepEqual(readFileSync(file), damaged);
  }
});

test("a save owns one receipt and withdrawal removes every suppression marker", (t) => {
  const { home, repo } = inboxFixture(t);
  const id = "a".repeat(64);
  const receipt = "b".repeat(64);
  const first = "a".repeat(101);
  const second = "b".repeat(101);
  access(home, repo.project, (s) => {
    const { db } = s;
    initializeInbox(db);
    initializeOrigin(db);
    const save = db.prepare(
      "INSERT INTO lesson_saved VALUES(?,'epoch','tree','root',1,?,1,'import','incomplete-result','One page','Read all','Checked counts')",
    );
    for (const token of [first, second, "short"]) save.run(token, token);
    const origin = db.prepare("INSERT INTO lesson_origin VALUES(?,?,?)");
    const marker = db.prepare("INSERT INTO lesson_suppression VALUES(?,1)");
    for (const malformed of ["A".repeat(64), id.slice(1), id + "\0more"]) {
      assert.throws(() => origin.run(first, malformed, receipt), /CHECK/);
      assert.throws(() => origin.run(first, id, malformed), /CHECK/);
      assert.throws(() => marker.run(malformed), /CHECK/);
    }
    assert.throws(() => origin.run("short", id, receipt), /CHECK/);
    assert.throws(
      () => origin.run("x".repeat(101), id, receipt),
      /FOREIGN KEY/,
    );
    origin.run(first, id, receipt);
    assert.throws(() => origin.run(second, id, id), /UNIQUE/);
    assert.throws(() => origin.run(second, receipt, receipt), /UNIQUE/);
    db.prepare("DELETE FROM lesson_saved WHERE token=?").run(first);
    assert.equal(db.prepare("SELECT 1 FROM lesson_origin").get(), undefined);
    origin.run(second, receipt, id);
    marker.run(id);
    setLearning(s, repo.project, false);
    assert.equal(db.prepare("SELECT 1 FROM lesson_origin").get(), undefined);
    assert.equal(
      db.prepare("SELECT 1 FROM lesson_suppression").get(),
      undefined,
    );
  });
});
