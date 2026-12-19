import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { fixture } from "../../fixture.ts";
import { access, policy } from "../../../server/store/access.ts";

test("SQLite rolls back a hot journal before an incompatible store is refused", (t) => {
  const { home, repo } = fixture(t, false);
  const file = join(home, repo.project + ".sqlite");
  access(home, repo.project, ({ db }) => {
    db.exec(
      "INSERT INTO deliveries VALUES('expired',1); CREATE TABLE memory_schema(version INTEGER); INSERT INTO memory_schema VALUES (2)",
    );
    const insert = db.prepare(
      "INSERT INTO deliveries VALUES (?,4102444800000)",
    );
    for (let i = 0; i < 256; i++) insert.run(i + "x".repeat(500));
  });
  const committed = readFileSync(file);
  const child = spawnSync(
    process.execPath,
    [
      "-e",
      `
    const db = new (require("node:sqlite").DatabaseSync)(process.argv[1]);
    db.exec("PRAGMA synchronous=FULL; PRAGMA cache_size=4; BEGIN IMMEDIATE; UPDATE project SET enabled=0; UPDATE deliveries SET received=2");
    process.kill(process.pid,"SIGKILL");
  `,
      file,
    ],
    { timeout: 15000 },
  );
  assert.equal(child.signal, "SIGKILL");
  assert.ok(readFileSync(file + "-journal").length > 512);
  assert.ok(!committed.equals(readFileSync(file)));
  assert.throws(() => access(home, repo.project, policy), /Incompatible store/);
  assert.equal(existsSync(file + "-journal"), false);
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    assert.equal(db.prepare("SELECT enabled FROM project").get()?.enabled, 1);
    assert.equal(
      db.prepare("SELECT received FROM deliveries WHERE key='expired'").get()
        ?.received,
      1,
    );
    assert.equal(
      db
        .prepare(
          "SELECT count(*) AS n FROM deliveries WHERE received=4102444800000",
        )
        .get()?.n,
      256,
    );
    assert.equal(
      db.prepare("PRAGMA integrity_check").get()?.integrity_check,
      "ok",
    );
  } finally {
    db.close();
  }
});
