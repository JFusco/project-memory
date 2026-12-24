import assert from "node:assert/strict";
import { readFileSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { fixture } from "../../fixture.ts";
import { setup } from "../sessions/chat.ts";
import { access, policy } from "../../../server/store/access.ts";
import { configure, disable } from "../../../server/projects/configure.ts";

test("incompatible layouts stop before setup, expiry and the requested operation", (t) => {
  const { home, repo } = fixture(t, false);
  const store = join(home, repo.project + ".sqlite");
  const original = join(home, "template");
  access(home, repo.project, ({ db }) =>
    db.exec("INSERT INTO deliveries VALUES ('expired',0)"),
  );
  copyFileSync(store, original);
  for (const sql of [
    "PRAGMA user_version=2",
    "PRAGMA user_version=0",
    "PRAGMA application_id=5",
    "CREATE TABLE memory_schema(version INTEGER NOT NULL); INSERT INTO memory_schema VALUES(2); PRAGMA user_version=1",
    "CREATE TABLE unknown_layout(value TEXT)",
    "ALTER TABLE records ADD COLUMN extra",
    "DROP INDEX bound; CREATE INDEX bound ON sessions(native)",
    "DROP TRIGGER edited",
    "DROP TABLE skip_counts",
    "DROP INDEX activity_day",
    "DROP TABLE deliveries",
    "INSERT INTO lookup(lookup,rank) VALUES ('secure-delete',0)",
    "UPDATE project SET id='another'",
    "DELETE FROM project",
    "INSERT INTO project VALUES('another','Other',1,0)",
  ]) {
    copyFileSync(original, store);
    const db = new DatabaseSync(store);
    try {
      db.exec(sql);
    } finally {
      db.close();
    }
    const before = readFileSync(store);
    let ran = false;
    const refusal = /Incompatible store|Wrong project/;
    assert.throws(
      () =>
        access(home, repo.project, () => {
          ran = true;
          throw Error("action failed");
        }),
      refusal,
      sql,
    );
    assert.equal(ran, false, sql);
    assert.deepEqual(readFileSync(store), before, sql);
    assert.throws(() => configure(home, repo), refusal, sql);
    assert.deepEqual(readFileSync(store), before, sql);
  }
});

test("version four or later rejects an inexact draft table before running the operation", (t) => {
  const { home, repo } = setup(t);
  const store = join(home, repo.project + ".sqlite");
  const db = new DatabaseSync(store);
  try {
    const version = db.prepare("PRAGMA user_version").get()?.user_version;
    assert.ok(typeof version === "number" && version >= 4);
    db.exec("CREATE TABLE handoff_drafts(note TEXT)");
  } finally {
    db.close();
  }

  const before = readFileSync(store);
  let ran = false;
  assert.throws(
    () =>
      access(home, repo.project, () => {
        ran = true;
      }),
    { message: "Incompatible store" },
  );
  assert.equal(ran, false);
  assert.deepEqual(readFileSync(store), before);
});

test("existing version one stores retain policy and history through explicit enable", (t) => {
  const { home, repo, run } = fixture(t, false);
  const entry = run("checkpoint", { next: "Review." }) as { id: string };
  access(home, repo.project, disable);
  assert.equal(access(home, repo.project, policy).enabled, 0);
  assert.equal(configure(home, repo).enabled, 1);
  access(home, repo.project, ({ db }) => {
    assert.equal(db.prepare("SELECT id FROM records").get()?.id, entry.id);
    assert.equal(db.prepare("SELECT active FROM sessions").get()?.active, 0);
  });
});
