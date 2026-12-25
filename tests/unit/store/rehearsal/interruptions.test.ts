import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sqlite, { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { seed } from "./fixture.ts";
import { capture, restore } from "./generation.ts";

test("writers, journals and an interrupted backup prevent publication without consuming the originals", async (t) => {
  const { root, sources } = await seed(t);
  const before = sources.map(({ file }) => readFileSync(file));
  const checkSources = () =>
    sources.forEach(({ file }, i) =>
      assert.ok(readFileSync(file).equals(before[i])),
    );
  for (const role of ["roster", "project", "queue"]) {
    const { file } = sources.find((s) => s.role === role)!;
    const directory = join(root, role + "-busy");
    const writer = new DatabaseSync(file);
    try {
      writer.exec("BEGIN IMMEDIATE");
      await assert.rejects(capture(sources, directory));
      assert.equal(existsSync(join(directory, "manifest.json")), false);
    } finally {
      writer.close();
    }
    checkSources();
    const journal = file + "-journal";
    writeFileSync(journal, "unfinished", { mode: 0o600, flag: "wx" });
    await assert.rejects(capture(sources, join(root, role + "-journal")));
    assert.equal(readFileSync(journal, "utf8"), "unfinished");
    unlinkSync(journal);
    checkSources();
  }

  const output = join(root, "interrupted");
  const copy = sqlite.backup;
  let count = 0;
  t.mock.method(sqlite, "backup", async (...args: Parameters<typeof copy>) => {
    if (++count === 2) {
      // Use a separate process so an accidentally released OS lock
      // cannot be hidden by SQLite's in-process connection bookkeeping.
      execFileSync(process.execPath, [
        "--disable-warning=ExperimentalWarning",
        "--input-type=module",
        "-e",
        `import assert from "node:assert/strict";
        import { DatabaseSync } from "node:sqlite";
        for (const file of process.argv.slice(1)) {
          const contender = new DatabaseSync(file, { timeout: 0 });
          try {
            assert.throws(() => contender.exec("BEGIN IMMEDIATE"), /locked/);
          } finally {
            contender.close();
          }
        }`,
        ...sources.map((s) => s.file),
      ]);
      throw Error("interrupted after first file");
    }
    return copy(...args);
  });
  try {
    await assert.rejects(
      capture(sources, output),
      /interrupted after first file/,
    );
  } finally {
    t.mock.restoreAll();
  }
  assert.equal(count, 2);
  assert.equal(existsSync(join(output, "manifest.json")), false);
  checkSources();
  const fresh = await capture(sources, join(root, "retry"));
  assert.equal(
    (await restore(fresh, join(root, "retry-copy"))).length,
    sources.length,
  );
  checkSources();
});
