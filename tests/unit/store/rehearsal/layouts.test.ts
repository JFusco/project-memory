import assert from "node:assert/strict";
import { chmodSync, copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { backup, DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { fixture } from "../../../fixture.ts";
import { hasDiscoveryLayout } from "../../../../server/store/discovery.ts";
import { hasLearning } from "../../../../server/store/learning.ts";
import { hasProofs } from "../../../../server/store/proof.ts";
import { hasProvenance } from "../../../../server/store/provenance.ts";
import { hasShares } from "../../../../server/store/sharing.ts";
import { hasInbox } from "../../../../server/store/inbox.ts";
import { hasOrigin } from "../../../../server/store/origin.ts";
import { hasDrafts } from "../../../../server/store/drafts.ts";
import { layout, layouts } from "./layout.ts";
import { read } from "../../../../server/store/read.ts";

test("the project reader preserves all 53 current catalogs after SQLite backup", async (t) => {
  const {
    root,
    home,
    repo: { project },
  } = fixture(t, false);
  const file = join(home, project + ".sqlite");
  const base = join(root, "template");
  copyFileSync(file, base);
  let checked = 0;
  for (const { version, variant, origin, id } of layouts()) {
    copyFileSync(base, file);
    const writer = new DatabaseSync(file);
    try {
      writer.exec("BEGIN");
      layout(writer, version, variant, origin);
      writer.exec("COMMIT");
    } finally {
      writer.close();
    }
    const source = readFileSync(file);
    const folder = join(root, id);
    mkdirSync(folder, { mode: 0o700 });
    const target = join(folder, project + ".sqlite");
    const db = new DatabaseSync(file, { readOnly: true });
    try {
      await backup(db, target);
    } finally {
      db.close();
    }
    chmodSync(target, 0o600);
    const before = readFileSync(target);
    read(folder, project, ({ db }) => {
      assert.equal(
        db.prepare("PRAGMA user_version").get()?.user_version,
        version,
        id,
      );
      assert.equal(hasDiscoveryLayout(db), version >= 4, id);
      assert.equal(hasLearning(db), version >= 5, id);
      assert.equal(hasProofs(db), [6, 7, 9, 10, 12, 13].includes(version), id);
      assert.equal(hasShares(db), [7, 10, 13].includes(version), id);
      assert.equal(hasInbox(db), version >= 8, id);
      assert.equal(hasProvenance(db), version >= 11, id);
      assert.equal(hasOrigin(db), origin, id);
      assert.equal(
        hasDrafts(db),
        variant === "grant" || variant === "local",
        id,
      );
      assert.equal(
        !!db
          .prepare("SELECT 1 FROM sqlite_schema WHERE name='desktop_progress'")
          .get(),
        variant === "local",
        id,
      );
    });
    assert.ok(readFileSync(target).equals(before), id);
    assert.ok(readFileSync(file).equals(source), id);
    checked++;
  }
  assert.equal(checked, 53);
});

test("unsupported versions, layouts and mismatched ids stop before any read or upgrade", (t) => {
  const {
    home,
    root,
    repo: { project },
  } = fixture(t, false);
  const file = join(home, project + ".sqlite");
  const base = join(root, "template");
  copyFileSync(file, base);
  for (const [version, variant, sql, message = "Incompatible store"] of [
    [13, "local", "PRAGMA user_version=2"],
    [13, "local", "PRAGMA user_version=99"],
    [13, "local", "CREATE TABLE unexpected(value TEXT)"],
    [13, "local", "UPDATE project SET id='different'", "Wrong project"],
    [3, "grant", ""],
    [13, "local", "PRAGMA user_version=12"],
  ] as const) {
    copyFileSync(base, file);
    const db = new DatabaseSync(file);
    try {
      db.exec("BEGIN");
      layout(db, version, variant);
      if (sql) db.exec(sql);
      db.exec("COMMIT");
    } finally {
      db.close();
    }
    const before = readFileSync(file);
    const label = `${version} ${variant} ${sql}`.trimEnd();
    assert.throws(
      () =>
        read(home, project, () => assert.fail("accessed incompatible data")),
      { message },
      label,
    );
    assert.ok(readFileSync(file).equals(before), label);
  }
});
