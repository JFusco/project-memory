import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { hasOrigin } from "../../server/store/origin.ts";
import { read } from "../../server/store/read.ts";
import { fixture } from "../fixture.ts";
import { layout, layouts } from "../unit/store/rehearsal/layout.ts";

// Pass one independently identified app snapshot per run. Exercise its
// packaged dashboard reader directly, without starting the application.
assert.equal(process.argv.length, 3, "Expected one app bundle");
const contents = realpathSync(join(process.argv[2], "Contents"));
const node = join(contents, "Helpers/node");
const cli = join(contents, "Resources/engine/server/cli.ts");

test("packaged reader accepts 18 controls and refuses 18 origin catalogs without writing", (t) => {
  const { home, root, repo } = fixture(t, false);
  const file = join(home, repo.project + ".sqlite");
  const base = join(root, "template");
  copyFileSync(file, base);
  const input = JSON.stringify({
    action: "permissions",
    checkout: repo.root,
    source: home,
  });
  let controls = 0,
    refusals = 0;
  for (const { version, variant, origin, id } of layouts()) {
    if (version < 8) continue;
    copyFileSync(base, file);
    const db = new DatabaseSync(file);
    try {
      db.exec("BEGIN");
      layout(db, version, variant, origin);
      db.exec("COMMIT");
    } finally {
      db.close();
    }
    read(home, repo.project, ({ db }) =>
      assert.equal(hasOrigin(db), origin, id),
    );
    const before = readFileSync(file);
    const output = execFileSync(
      node,
      ["--disable-warning=ExperimentalWarning", cli, "dashboard"],
      {
        cwd: "/",
        env: { HOME: root, PATH: "/usr/bin:/bin" },
        encoding: "utf8",
        input,
        timeout: 60000,
      },
    );
    assert.ok(readFileSync(file).equals(before), id);
    assert.deepEqual(readdirSync(home), [repo.project + ".sqlite"], id);
    const response = JSON.parse(output);
    if (origin) {
      assert.deepEqual(response, { ok: false, state: "incompatible" }, id);
      refusals++;
    } else {
      assert.equal(response.ok, true, id);
      assert.equal(response.data.available.catalog, true, id);
      assert.equal(response.data.value.length, 6, id);
      controls++;
    }
  }
  assert.equal(controls, 18);
  assert.equal(refusals, 18);
});
