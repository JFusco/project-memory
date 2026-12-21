import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  readFileSync,
  readdirSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { read } from "../../../server/store/read.ts";
import { initializeSelection } from "../../../server/store/schema.ts";
import { dashboard } from "../../../server/viewer/dashboard.ts";

test("legacy snapshots keep each available section and never add missing tables", (t) => {
  const { home, repo } = fixture(t);
  const file = join(home, repo.project + ".sqlite");
  const bytes = () => readFileSync(file);
  const query = (action: string) =>
    dashboard({ checkout: repo.root, source: home, action });
  const db = new DatabaseSync(file);
  try {
    initializeSelection(db);
    for (const [sql, baseline, daily, reasons] of [
      ["", true, true, true],
      ["DROP TABLE handoff_selection; PRAGMA user_version=1", true, true, true],
      ["DROP TABLE baseline", false, true, true],
      ["DROP TABLE capture_activity", false, false, true],
      ["DROP TABLE skip_counts", false, false, false],
    ] as const) {
      if (sql) db.exec(sql);
      const before = bytes();
      const value = read(home, repo.project, (s) => {
        assert.throws(() => s.db.exec("DELETE FROM sessions"), /readonly/);
        return s.available;
      });
      assert.deepEqual(value, { catalog: false, baseline, daily, reasons });
      assert.equal(query("explorer").ok, true);
      assert.equal(query("catalog").ok, true);
      if (!daily)
        assert.deepEqual(query("daily"), { ok: false, state: "unsupported" });
      if (!baseline)
        assert.deepEqual(query("baseline"), {
          ok: false,
          state: "unsupported",
        });
      assert.deepEqual(bytes(), before);
      assert.deepEqual(readdirSync(home), [repo.project + ".sqlite"]);
    }
  } finally {
    db.close();
  }
});

test("missing, replaced, insecure, incompatible and locked files cannot deliver data", (t) => {
  const { home, repo, root } = fixture(t);
  const file = join(home, repo.project + ".sqlite"),
    backup = join(root, "copy");
  const request = (source = home) =>
    dashboard({ checkout: repo.root, source, action: "records" });
  const refuse = (state: string, source = home) =>
    assert.deepEqual(request(source), { ok: false, state });
  const missing = join(root, "absent");
  refuse("unavailable", missing);
  assert(!existsSync(missing));
  chmodSync(file, 0o644);
  refuse("unavailable");
  chmodSync(file, 0o600);
  copyFileSync(file, backup);
  assert.throws(
    () => read(home, repo.project, () => renameSync(backup, file)),
    /changed/,
  );
  assert(request().ok);
  const db = new DatabaseSync(file);
  try {
    db.exec("BEGIN EXCLUSIVE");
    refuse("busy");
    db.exec("ROLLBACK; UPDATE project SET enabled=0");
    refuse("disabled");
    db.exec("UPDATE project SET id='other'");
    refuse("wrong-project");
    db.exec("PRAGMA user_version=2");
    refuse("incompatible");
  } finally {
    db.close();
  }
  writeFileSync(file + "-wal", "unexpected", { mode: 0o600 });
  refuse("unavailable");
});

test("a hot rollback journal needs ordinary recovery and remains byte-identical", (t) => {
  const { home, repo } = fixture(t);
  const file = join(home, repo.project + ".sqlite");
  access(home, repo.project, ({ db }) => {
    const insert = db.prepare(
      "INSERT INTO deliveries VALUES (?,4102444800000)",
    );
    for (let i = 0; i < 256; i++) insert.run(i + "x".repeat(500));
  });
  const child = spawnSync(
    process.execPath,
    [
      "-e",
      `
 const db=new (require("node:sqlite").DatabaseSync)(process.argv[1]);
 db.exec("PRAGMA synchronous=FULL; PRAGMA cache_size=4; BEGIN IMMEDIATE; UPDATE project SET enabled=0; UPDATE deliveries SET received=2");
 process.kill(process.pid,"SIGKILL");`,
      file,
    ],
    { timeout: 15000 },
  );
  assert.equal(child.signal, "SIGKILL");
  const snapshot = () => [file, file + "-journal"].map((f) => readFileSync(f));
  const before = snapshot();
  assert(before[1].length > 512);
  assert.deepEqual(
    dashboard({ checkout: repo.root, source: home, action: "records" }),
    { ok: false, state: "needs-recovery" },
  );
  assert.deepEqual(snapshot(), before);
});
