import assert from "node:assert/strict";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  linkSync,
  readFileSync,
  renameSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { insert, pair, retire } from "./lesson-pair.ts";
import { withQueue } from "../../../server/store/desktop-queue.ts";
import { read } from "../../../server/store/read.ts";
import { recoverLessonPair } from "../../../server/store/lesson-transaction.ts";

test("super-journals may only describe this private pair and stay untouched", (t) => {
  const { main, queue, run, check } = pair(t);
  const master = main + "-mj1234569AB";
  const privateFile = { mode: 0o600 };
  const body = Buffer.from(main + "-journal\0" + queue + "-journal\0");
  const refuse = () =>
    assert.throws(() => run(() => assert.fail("admitted")), /Recovery needed/);
  symlinkSync(master + ".absent", master);
  refuse();
  unlinkSync(master);
  writeFileSync(master, body, privateFile);
  linkSync(master, master + "-duplicate");
  refuse();
  unlinkSync(master + "-duplicate");
  chmodSync(master, 0o644);
  refuse();
  chmodSync(master, 0o600);
  writeFileSync(master, body.subarray(1));
  refuse();
  assert.deepEqual(readFileSync(master), body.subarray(1));
  writeFileSync(master, body);
  const misplaced = queue + "-mj1234569AB";
  renameSync(master, misplaced);
  refuse();
  renameSync(misplaced, master);
  for (const raw of [body, Buffer.alloc(0)]) {
    writeFileSync(master, raw);
    run(() => {});
    assert.deepEqual(readFileSync(master), raw);
    check(false);
  }
});

function journalWithMaster(master: string) {
  const path = Buffer.from(master);
  const trailer = Buffer.alloc(16);
  trailer.writeUInt32BE(path.length);
  trailer.writeUInt32BE(
    path.reduce((n, b) => n + (b > 127 ? b - 256 : b), 0) >>> 0,
    4,
  );
  Buffer.from("d9d505f920a163d7", "hex").copy(trailer, 8);
  return Buffer.concat([Buffer.alloc(512), path, trailer]);
}

test("an unexpected rollback pointer refuses every ordinary opener and a mismatched recovery", (t) => {
  const { main, queue, home, project, directory, check } = pair(t);
  const unexpected = main + "-mj1234569AC";
  const bytes = journalWithMaster(unexpected);
  for (const file of [main, queue]) {
    const journal = file + "-journal";
    writeFileSync(journal, bytes, { mode: 0o600 });
    writeFileSync(
      unexpected,
      main + "-journal\0" + queue + "_wrong-journal\0",
      { mode: 0o600 },
    );
    if (file === main)
      assert.throws(
        () => read(home, project, () => assert.fail()),
        /Recovery needed/,
      );
    else
      assert.throws(
        () => withQueue(directory, {}, () => assert.fail()),
        /Recovery needed/,
      );
    assert.throws(
      () => recoverLessonPair(home, project, () => {}, directory),
      /Recovery needed/,
    );
    assert.deepEqual(readFileSync(journal), bytes);
    unlinkSync(journal);
    unlinkSync(unexpected);
  }
  check(false);
});

test("even an absent queue-side master requires recovery and fails paired validation", (t) => {
  const { queue, home, project, directory, check } = pair(t);
  const master = queue + "-mj1234569AC";
  const journal = queue + "-journal";
  const bytes = journalWithMaster(master);
  assert.equal(existsSync(master), false);
  writeFileSync(journal, bytes, { mode: 0o600 });
  for (const readOnly of [true, false]) {
    assert.throws(
      () => withQueue(directory, { readOnly }, () => assert.fail("admitted")),
      /Recovery needed/,
    );
    assert.deepEqual(readFileSync(journal), bytes);
  }
  assert.throws(
    () => recoverLessonPair(home, project, () => {}, directory),
    /Recovery needed/,
  );
  assert.deepEqual(readFileSync(journal), bytes);
  unlinkSync(journal);
  check(false);
});

test("replacing the queue while writing prevents the project migration", (t) => {
  const { queue, run, check } = pair(t);
  try {
    assert.throws(
      () =>
        run((db) => {
          insert(db);
          retire(db);
          renameSync(queue, queue + ".held");
          copyFileSync(queue + ".held", queue);
        }),
      /Store changed/,
    );
  } finally {
    if (existsSync(queue + ".held")) renameSync(queue + ".held", queue);
  }
  check(false);
});

for (const side of ["main", "queue"] as const)
  test(
    "WAL on " + side + " is refused without converting it to DELETE",
    (t) => {
      const f = pair(t);
      const path = f[side];
      const db = new DatabaseSync(path);
      try {
        db.exec("PRAGMA journal_mode=WAL");
      } finally {
        db.close();
      }
      assert.throws(
        () => f.run(() => assert.fail("admitted")),
        /Unsafe storage|Conflicting store files/,
      );
      const after = new DatabaseSync(path, { readOnly: true });
      try {
        assert.equal(
          after.prepare("PRAGMA journal_mode").get()?.journal_mode,
          "wal",
        );
      } finally {
        after.close();
      }
    },
  );
