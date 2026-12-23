import assert from "node:assert/strict";
import { test } from "node:test";
import { symlinkSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { measureInventory } from "../../../../server/lessons/inventory/measure.ts";
import { repository } from "./repository.ts";

const recursive = "node --test 'tests/**/*.test.js'";
const active = () => true;

test("one deadline covers all reads, and cancellation discards a partial measurement", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/nested/a.test.js");
  const id = commit(recursive);
  assert.equal(measureInventory(root, id, active), "compared");
  let live = true;
  assert.equal(
    measureInventory(root, id, () => {
      const current = live;
      live = false;
      return current;
    }),
    "unavailable",
  );
  let elapsed = 0;
  const clock = t.mock.method(performance, "now", () => (elapsed += 1000));
  assert.equal(measureInventory(root, id, active), "unavailable");
  clock.mock.restore();
});

test("oversized manifests and control characters in tracked names yield no partial result", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/nested/a.test.js");
  write(
    "package.json",
    JSON.stringify({
      scripts: { test: recursive },
      description: "a".repeat(65536),
    }),
  );
  assert.equal(measureInventory(root, commit(), active), "unavailable");
  write("tests/bad\npath.test.js");
  assert.equal(
    measureInventory(root, commit(recursive), active),
    "unavailable",
  );
});

test("a large listing with more than 20,000 entries is never treated as a sample", (t) => {
  const { root, write, commit, git, input } = repository(t);
  write("tests/nested/a.test.js");
  commit(recursive);
  const blob = git("rev-parse", "HEAD:tests/nested/a.test.js");
  const lines = Array.from(
    { length: 20000 },
    (_, i) =>
      "100644 " +
      blob +
      "\ttests/nested/t" +
      String(i).padStart(5, "0") +
      ".test.js\n",
  );
  input(lines.join(""), "update-index", "--index-info");
  git("commit", "-qm", "large listing");
  assert.equal(
    measureInventory(root, git("rev-parse", "HEAD"), active),
    "unavailable",
  );
});

test("linked manifests and linked tests are never followed", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/nested/a.test.js");
  write("elsewhere.json", JSON.stringify({ scripts: { test: recursive } }));
  symlinkSync("elsewhere.json", join(root, "package.json"));
  assert.equal(measureInventory(root, commit(), active), "unavailable");
  unlinkSync(join(root, "package.json"));
  symlinkSync("a.test.js", join(root, "tests/nested/link.test.js"));
  assert.equal(
    measureInventory(root, commit(recursive), active),
    "unavailable",
  );
});
