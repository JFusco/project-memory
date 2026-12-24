import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { pair, insert, retire } from "./lesson-pair.ts";

test("the project and attached queue both have durable settings and roll back together", (t) => {
  const { run, check } = pair(t);
  let commits = 0;
  for (const step of ["insert", "retire", "success"]) {
    const attempt = () =>
      run(
        (db) => {
          assert.ok(db.isTransaction);
          for (const schema of ["main", "queue"]) {
            for (const [key, value] of Object.entries({
              synchronous: 3,
              secure_delete: 1,
              journal_mode: "delete",
              fullfsync: 1,
              temp_store: 2,
            }))
              assert.equal(
                db.prepare(`PRAGMA ${schema}.${key}`).get()?.[key],
                value,
              );
          }
          insert(db);
          if (step === "insert") throw Error("after insert");
          retire(db);
          if (step === "retire") throw Error("after retirement");
        },
        () => {
          commits++;
        },
      );
    if (step === "success") attempt();
    else
      assert.throws(
        attempt,
        step === "insert" ? /after insert/ : /after retirement/,
      );
    check(step === "success");
    assert.equal(commits, step === "success" ? 1 : 0);
  }
});

test("a reader blocking COMMIT rolls back both files before a fresh attempt", (t) => {
  const { queue, run, check } = pair(t);
  const reader = new DatabaseSync(queue, { readOnly: true });
  let attempted = false;
  try {
    reader.exec("BEGIN; SELECT * FROM desktop_drafts");
    assert.throws(
      () =>
        run(
          (db) => {
            insert(db);
            retire(db);
          },
          () => {
            attempted = true;
          },
        ),
      /Commit rolled back/,
    );
    assert.ok(attempted);
  } finally {
    reader.close();
  }
  check(false);
  run((db) => {
    insert(db);
    retire(db);
  });
  check(true);
});

test("an attached writer prevents admission before a decision", (t) => {
  const { queue, run, check } = pair(t);
  const writer = new DatabaseSync(queue);
  try {
    writer.exec("BEGIN IMMEDIATE");
    assert.throws(() => run(() => assert.fail("admitted")), /locked|expired/);
  } finally {
    writer.close();
  }
  check(false);
});

test("an unsafe setting or schema at the end of a write aborts the entire decision", (t) => {
  const { run, check } = pair(t);
  for (const [sql, reason] of [
    ["PRAGMA queue.secure_delete=OFF", /Unsafe storage/],
    ["CREATE TABLE queue.unexpected(value)", /Invalid local inbox/],
    ["CREATE TABLE main.unexpected(value)", /Incompatible store/],
  ] as const) {
    assert.throws(
      () =>
        run((db) => {
          insert(db);
          retire(db);
          db.exec(sql);
        }),
      reason,
    );
    check(false);
  }
});
