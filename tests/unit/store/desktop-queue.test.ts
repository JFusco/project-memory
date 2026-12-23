import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import fs, {
  existsSync,
  mkdtempSync,
  chmodSync,
  copyFileSync,
  linkSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import {
  localPair,
  queueFile,
  withQueue,
} from "../../../server/store/desktop-queue.ts";
import { staging } from "../lessons/desktop/fixture.ts";

test("the queue refuses unsafe permissions, links, replacement and conflicting SQLite files", (t) => {
  const { decide, inspect, directory, sender } = staging(t);
  decide("enable");
  const send = sender();
  const { file } = queueFile(directory);
  assert.throws(() => localPair(file, file), /same file/);
  chmodSync(file, 0o644);
  assert.throws(inspect, /Unsafe/);
  send();
  chmodSync(file, 0o600);
  linkSync(file, file + "-copy");
  assert.throws(inspect, /Unsafe/);
  unlinkSync(file + "-copy");
  for (const suffix of ["-wal", "-shm"]) {
    writeFileSync(file + suffix, "", { mode: 0o600 });
    assert.throws(inspect, /Conflicting/);
    send();
    unlinkSync(file + suffix);
  }
  renameSync(file, file + "-held");
  copyFileSync(file + "-held", file);
  assert.throws(inspect, /Invalid local clock/);
  send();
  renameSync(file + "-held", file);
  assert.equal(inspect().rows.length, 0);
  send();
  assert.equal(inspect().rows.length, 1);
});

test("only an absent queue permits an unpinned sender", (t) => {
  const { directory, decide, sender, inspect } = staging(t);
  const home = join(directory, "Unassigned");
  assert.equal(existsSync(home), false);
  const unpinned = sender();
  unpinned();
  assert.equal(existsSync(home), false);
  decide("enable");
  unpinned();
  assert.equal(inspect().rows.length, 0);

  const { file } = queueFile(directory);
  renameSync(file, file + "-held");
  try {
    assert.throws(() => sender(), /Desktop drafts unavailable/);
  } finally {
    renameSync(file + "-held", file);
  }
  sender()();
  assert.equal(inspect().rows.length, 1);
});

test("a disappearing rollback journal fails Desktop connection initialization", (t) => {
  const { directory, decide, sender, inspect } = staging(t);
  decide("enable");
  const journal = queueFile(directory).file + "-journal";
  writeFileSync(journal, "", { mode: 0o600 });
  const stat = fs.lstatSync;
  let lookups = 0;
  t.mock.method(fs, "lstatSync", (...args: Parameters<typeof stat>) => {
    if (args[0] === journal && ++lookups === 2) unlinkSync(journal);
    return stat(...args);
  });
  syncBuiltinESMExports();
  try {
    assert.throws(() => sender(), /Desktop drafts unavailable/);
    assert.equal(lookups, 2);
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
  sender()();
  assert.equal(inspect().rows.length, 1);
});

test("a different project volume refuses enrollment without staging", (t) => {
  const {
    home,
    repo,
    directory,
    preview,
    run,
    subject,
    decide,
    inspect,
    sender,
  } = staging(t);
  const original = preview();
  assert.equal(original.state, "off");
  const project = join(home, repo.project + ".sqlite");
  const { file } = queueFile(directory);
  const stat = fs.lstatSync;
  const a = stat(file, { bigint: true });
  const b = stat(project, { bigint: true });
  assert.equal(a.dev, b.dev);
  assert.notEqual(a.ino, b.ino);
  localPair(file, project);
  const before = inspect();

  t.mock.method(fs, "lstatSync", (...args: Parameters<typeof stat>) => {
    const result = stat(...args);
    if (args[0] === project && typeof result?.dev === "bigint")
      result.dev = a.dev + 1n;
    return result;
  });
  syncBuiltinESMExports();
  try {
    assert.throws(() => localPair(file, project), /Different volume/);
    assert.equal(preview().state, "unavailable");
    assert.throws(
      () => run({ ...subject, action: "enable", expected: original.token }),
      /Stale preview/,
    );
    assert.throws(() => decide("enable"), /Source unavailable/);
    assert.deepEqual(inspect(), before);
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
  assert.equal(decide("enable").state, "enabled");
  sender()();
  assert.equal(inspect().grants.length, 1);
  assert.equal(inspect().rows.length, 1);
});

for (const [name, sql] of [
  ["incompatible version", "PRAGMA user_version=2"],
  [
    "additional trigger",
    "CREATE TRIGGER unsafe AFTER INSERT ON desktop_rate BEGIN SELECT 1; END",
  ],
  [
    "broken reference",
    "PRAGMA foreign_keys=OFF; INSERT INTO desktop_rate VALUES('unknown',1)",
  ],
  ["replaced source", "UPDATE desktop_sources SET root='/another'"],
  ["changed journal", "PRAGMA journal_mode=WAL"],
]) {
  test(name + " suspends approval and intake", (t) => {
    const { decide, directory, preview, sender } = staging(t);
    decide("enable");
    const send = sender();
    const { file } = queueFile(directory);
    const db = new DatabaseSync(file);
    try {
      db.exec(sql);
    } finally {
      db.close();
    }
    assert.throws(
      preview,
      /Invalid local inbox|Replaced grant|Unsafe storage|Conflicting/,
    );
    send();
    const after = new DatabaseSync(file, { readOnly: true });
    try {
      assert.equal(
        after.prepare("SELECT count(*) AS n FROM desktop_drafts").get()?.n,
        0,
      );
      if (name === "changed journal")
        assert.equal(
          after.prepare("PRAGMA journal_mode").get()?.journal_mode,
          "wal",
        );
    } finally {
      after.close();
    }
  });
}

test("a contending sender times out and a cancelled commit leaves no partial rate update", (t) => {
  const { decide, directory, sender, inspect, card, repo } = staging(t);
  const { stamp } = decide("enable").entries[0];
  const send = sender();
  withQueue(directory, {}, () => {
    send(
      card,
      repo.root,
      () => true,
      () => true,
      performance.now() + 400,
    );
    assert.throws(
      () =>
        withQueue(directory, { deadline: performance.now() + 75 }, () => {}),
      /locked|expired/,
    );
  });
  assert.throws(
    () =>
      withQueue(
        directory,
        {
          beforeCommit: () => {
            throw Error("cancelled");
          },
        },
        (q) => {
          q.db
            .prepare("INSERT INTO desktop_rate VALUES(?,?)")
            .run(stamp, q.latest);
        },
      ),
    /cancelled/,
  );
  assert.equal(inspect().rows.length, 0);
  assert.equal(inspect().rate.length, 0);
  send();
  assert.equal(inspect().rows.length, 1);
});

test("an interrupted first setup leaves only an unpublished staging file", (t) => {
  const { directory, decide, sender, inspect } = staging(t);
  const abandoned = mkdtempSync(join(directory, ".desktop-"));
  const path = join(abandoned, "incomplete.sqlite");
  writeFileSync(path, "", { mode: 0o600 });
  assert.throws(() => queueFile(directory));
  decide("enable");
  sender()();
  assert.equal(inspect().rows.length, 1);
  assert.equal(existsSync(path), true);
});

for (const connected of [false, true])
  test(
    (connected ? "a connected sender" : "a new sender") +
      " recovers an interrupted queue write",
    (t) => {
      const { decide, directory, inspect, sender } = staging(t);
      decide("enable");
      const { file } = queueFile(directory);
      const earlier = connected ? sender() : undefined;
      const crash = spawnSync(
        process.execPath,
        [
          "--disable-warning=ExperimentalWarning",
          "-e",
          `
    const db=new (require("node:sqlite").DatabaseSync)(process.argv[1]);
    db.exec("PRAGMA cache_size=2; BEGIN IMMEDIATE; DELETE FROM desktop_sources");
    db.exec("CREATE TABLE transient(value BLOB); INSERT INTO transient VALUES(zeroblob(500000))");
    process.kill(process.pid,"SIGKILL");
  `,
          file,
        ],
        { timeout: 10000 },
      );
      assert.equal(crash.signal, "SIGKILL");
      assert.ok(existsSync(file + "-journal"));
      assert.throws(inspect, /readonly|read-only|locked/);
      (earlier ?? sender())();
      assert.equal(inspect().rows.length, 1);
      assert.equal(existsSync(file + "-journal"), false);
    },
  );
