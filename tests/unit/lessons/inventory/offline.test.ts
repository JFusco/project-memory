import assert from "node:assert/strict";
import { test } from "node:test";
import { renameSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { measureInventory } from "../../../../server/lessons/inventory/measure.ts";
import { repository } from "./repository.ts";

const shallow = "node --test 'tests/*.test.js'";
const recursive = "node --test 'tests/**/*.test.js'";
const active = () => true;

test("a missing package on a partial clone stays missing even with a reachable local remote", (t) => {
  const { base, root, git, write, commit } = repository(t);
  write("tests/sub/a.test.js");
  commit(shallow);
  const id = commit(recursive);
  const packageBlob = git("rev-parse", id + ":package.json");
  const clone = join(base, "partial");
  git("config", "uploadpack.allowFilter", "true");
  git("config", "uploadpack.allowAnySHA1InWant", "true");
  git(
    "clone",
    "-q",
    "--filter=blob:none",
    "--no-checkout",
    pathToFileURL(root).href,
    clone,
  );
  const objects = () =>
    git(
      "-C",
      clone,
      "cat-file",
      "--batch-all-objects",
      "--batch-check=%(objectname)",
    )
      .split("\n")
      .sort();
  const local = objects();
  assert(local.includes(id));
  assert(!local.includes(packageBlob));
  assert.equal(measureInventory(clone, id, active), "unavailable");
  assert.deepEqual(objects(), local);
  // A control read with file transport enabled really does fetch the blob.
  assert.equal(
    JSON.parse(git("-C", clone, "cat-file", "blob", packageBlob)).scripts.test,
    recursive,
  );
  assert(objects().includes(packageBlob));
});

test("replacement history and grafts cannot turn an unchanged script into a repair", (t) => {
  const { root, git, write, commit } = repository(t);
  write("tests/nested/a.test.js");
  const miss = commit(shallow);
  commit(recursive);
  const same = commit(recursive);
  const check = () => {
    assert.equal(git("rev-parse", "HEAD^"), miss);
    assert.equal(measureInventory(root, same, active), "compared");
  };
  git("replace", "--graft", same, miss);
  check();
  git("replace", "-d", same);
  write(".git/info/grafts", same + " " + miss + "\n");
  check();
});

test("missing history and shallow clones yield no historical evidence", (t) => {
  const { base, root, git, write, commit } = repository(t);
  write("tests/nested/a.test.js");
  const parent = commit(shallow);
  const id = commit(recursive);
  const clone = join(base, "shallow");
  git("clone", "-q", "--depth=1", pathToFileURL(root).href, clone);
  assert.equal(measureInventory(clone, id, active), "unavailable");
  renameSync(
    join(root, ".git/objects", parent.slice(0, 2), parent.slice(2)),
    join(base, "missing"),
  );
  assert.equal(measureInventory(root, id, active), "unavailable");
});
