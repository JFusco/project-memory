import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join, resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";

test("overlapping first enables leave one usable project", async (t) => {
  const { root, repo } = fixture(t, false);
  const home = join(root, "fresh");
  mkdirSync(home, { mode: 0o700 });
  const enable = () =>
    promisify(execFile)(
      process.execPath,
      [
        "--disable-warning=ExperimentalWarning",
        resolve("server/cli.ts"),
        "enable",
      ],
      {
        cwd: repo.root,
        env: { PATH: process.env.PATH, PROJECT_MEMORY_HOME: home },
      },
    );
  const results = await Promise.allSettled([enable(), enable()]);
  assert.ok(results.some((x) => x.status === "fulfilled"));
  for (const r of results) {
    if (r.status === "fulfilled")
      assert.equal(JSON.parse(r.value.stdout).enabled, 1);
    else assert.match(r.reason.stderr, /Project Memory unavailable/);
  }
  access(home, repo.project, ({ db }) => {
    assert.deepEqual(
      db
        .prepare("SELECT id FROM project")
        .all()
        .map((x) => x.id),
      [repo.project],
    );
    assert.equal(
      db.prepare("PRAGMA integrity_check").get()?.integrity_check,
      "ok",
    );
  });
});
