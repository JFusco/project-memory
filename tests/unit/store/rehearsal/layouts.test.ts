import assert from "node:assert/strict";
import { chmodSync, copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { backup, DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { fixture } from "../../../fixture.ts";
import { initializeDiscovery } from "../../../../server/store/discovery.ts";
import {
  enableLocalDrafts,
  hasDrafts,
  initializeDrafts,
} from "../../../../server/store/drafts.ts";
import { hasInbox, initializeInbox } from "../../../../server/store/inbox.ts";
import { initializeLearning } from "../../../../server/store/learning.ts";
import { initializeProofs } from "../../../../server/store/proof.ts";
import { initializeProvenance } from "../../../../server/store/provenance.ts";
import { read } from "../../../../server/store/read.ts";
import { initializeSelection } from "../../../../server/store/schema.ts";
import { initializeShares } from "../../../../server/store/sharing.ts";

const drafts = ["absent", "grant", "local"];
const versions = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const legacy = ["baseline", "capture_activity", "skip_counts"];

function layout(db: DatabaseSync, version: number, variant: string) {
  if (version === 1) {
    for (const table of legacy.slice(0, Number(variant)))
      db.exec("DROP TABLE " + table);
    return;
  }
  const base =
    version >= 11 ? version - 6 : version >= 8 ? version - 3 : version;
  if (base === 3) initializeSelection(db);
  if (base === 4) initializeDiscovery(db);
  if (base >= 5) initializeLearning(db);
  if (base >= 6) initializeProofs(db);
  if (base === 7) initializeShares(db);
  if (version >= 8) initializeInbox(db);
  if (version >= 11) initializeProvenance(db);
  if (variant !== "absent") initializeDrafts(db);
  if (variant === "local") enableLocalDrafts(db);
}

test("the project reader preserves all 35 current catalogs after SQLite backup", async (t) => {
  const {
    root,
    home,
    repo: { project },
  } = fixture(t, false);
  const file = join(home, project + ".sqlite");
  const base = join(root, "template");
  copyFileSync(file, base);
  const matrix = new Map([
    [1, ["0", "1", "2", "3"]],
    [3, ["absent"]],
  ]);
  for (const v of versions) matrix.set(v, drafts);
  let checked = 0;
  for (const [version, variants] of matrix)
    for (const variant of variants) {
      const id = version + "-" + variant;
      copyFileSync(base, file);
      const writer = new DatabaseSync(file);
      try {
        writer.exec("BEGIN");
        layout(writer, version, variant);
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
        assert.equal(hasInbox(db), version >= 8, id);
        assert.equal(
          hasDrafts(db),
          variant === "grant" || variant === "local",
          id,
        );
        assert.equal(
          !!db
            .prepare(
              "SELECT 1 FROM sqlite_schema WHERE name='desktop_progress'",
            )
            .get(),
          variant === "local",
          id,
        );
      });
      assert.ok(readFileSync(target).equals(before), id);
      assert.ok(readFileSync(file).equals(source), id);
      checked++;
    }
  assert.equal(checked, 35);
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
