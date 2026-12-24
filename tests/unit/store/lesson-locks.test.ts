import assert from "node:assert/strict";
import { once } from "node:events";
import fs, { existsSync, renameSync, symlinkSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { dirname, join, basename } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { Worker } from "node:worker_threads";
import { withQueue, queueFile } from "../../../server/store/desktop-queue.ts";
import { recoverLessonPair } from "../../../server/store/lesson-transaction.ts";
import { insert, retire, pair } from "./lesson-pair.ts";

test("a brief reader at COMMIT releases before the decision expires", async (t) => {
  const { queue, run, check } = pair(t);
  const gate = new Int32Array(new SharedArrayBuffer(4));
  const reader = new Worker(
    `
 const {parentPort,workerData:{queue,gate}}=require("node:worker_threads");
 const db=new (require("node:sqlite").DatabaseSync)(queue,{readOnly:true});
 db.exec("BEGIN; SELECT * FROM desktop_drafts");
 parentPort.postMessage("locked");
 Atomics.wait(gate,0,0,10000);
 Atomics.wait(gate,0,1,80);
 db.close();
 `,
    { eval: true, workerData: { queue, gate } },
  );
  try {
    await once(reader, "message");
    let count = 0;
    run(
      (db) => {
        insert(db);
        retire(db);
      },
      () => {
        count++;
        Atomics.store(gate, 0, 1);
        Atomics.notify(gate, 0);
      },
    );
    assert.equal(count, 1);
    check(true);
  } finally {
    await reader.terminate();
  }
});

test("withQueue never recreates a file that disappears immediately before open", (t) => {
  const { queue, directory, check } = pair(t);
  const stat = fs.lstatSync;
  let reads = 0;
  let removeAt = 0;
  t.mock.method(fs, "lstatSync", (...args: Parameters<typeof stat>) => {
    const result = stat(...args);
    if (args[0] === queue && ++reads === removeAt)
      renameSync(queue, queue + ".held");
    return result;
  });
  syncBuiltinESMExports();
  try {
    // Locate the last inspection before the SQLite open without depending
    // on how many times the storage checks inspect the file.
    queueFile(directory);
    removeAt = reads;
    reads = 0;
    assert.throws(
      () => withQueue(directory, {}, () => assert.fail("admitted")),
      /unable to open/,
    );
    assert.equal(existsSync(queue), false);
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
    if (existsSync(queue + ".held")) renameSync(queue + ".held", queue);
  }
  check(false);
});

test("disabled project recovery cannot authorize a save or enable the project", (t) => {
  const { main, home, project, directory, run } = pair(t);
  const db = new DatabaseSync(main);
  try {
    db.exec("UPDATE project SET enabled=0");
  } finally {
    db.close();
  }
  recoverLessonPair(home, project, () => {}, directory);
  assert.throws(
    () => run(() => assert.fail("admitted")),
    /Unavailable selection/,
  );
  const view = new DatabaseSync(main, { readOnly: true });
  try {
    assert.equal(view.prepare("SELECT enabled FROM project").get()?.enabled, 0);
    assert.equal(view.prepare("PRAGMA user_version").get()?.user_version, 5);
  } finally {
    view.close();
  }
});

test("paired recovery refuses noncanonical project paths before opening", (t) => {
  const { home, directory, project, check } = pair(t);
  const link = join(dirname(home), "alias");
  symlinkSync(dirname(home), link);
  assert.throws(
    () =>
      recoverLessonPair(
        join(link, basename(home)),
        project,
        () => {},
        directory,
      ),
    /Unsafe selection/,
  );
  check(false);
});
