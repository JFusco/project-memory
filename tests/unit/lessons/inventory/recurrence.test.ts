import assert from "node:assert/strict";
import { existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { inventoryRecurrence } from "../../../../server/lessons/inventory/recurrence.ts";
import { repository } from "./repository.ts";

const shallow = "node --test 'tests/unit/*.test.ts'";
const recursive =
  "node --disable-warning=ExperimentalWarning --test 'tests/unit/**/*.test.ts'";
const active = () => true;

test("only a committed return of the repaired selector's omission qualifies", (t) => {
  const { root, write, commit } = repository(t);
  write(
    "tests/unit/direct.test.ts",
    "import fs from 'node:fs'; fs.writeFileSync('ran','yes')",
  );
  write("tests/unit/sub/a.test.ts");
  commit(shallow);
  const fixed = commit(recursive);
  assert.equal(inventoryRecurrence(root, fixed, fixed, active), false);
  const unchanged = commit(recursive);
  write("package.json", JSON.stringify({ scripts: { test: shallow } }));
  assert.equal(inventoryRecurrence(root, unchanged, fixed, active), false);
  write("tests/unit/sub/b.test.ts");
  const current = commit(shallow);
  write("package.json", JSON.stringify({ scripts: { test: recursive } }));
  assert.equal(inventoryRecurrence(root, current, fixed, active), true);
  assert.equal(inventoryRecurrence(root, current, unchanged, active), false);
  assert(!existsSync(join(root, "ran")));
});

test("a recursive commit that changed the expected paths never proves a historical fix", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/unit/sub/a.test.ts");
  commit(shallow);
  unlinkSync(join(root, "tests/unit/sub/a.test.ts"));
  write("tests/unit/sub/b.test.ts");
  const changed = commit(recursive);
  assert.equal(
    inventoryRecurrence(root, commit(shallow), changed, active),
    false,
  );
});

test("changing a test at the same path cannot prove a selector-only repair", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/unit/sub/a.test.ts", "before");
  commit(shallow);
  write("tests/unit/sub/a.test.ts", "after");
  const changed = commit(recursive);
  assert.equal(
    inventoryRecurrence(root, commit(shallow), changed, active),
    false,
  );
});

test("conflicting JSON members cannot prove a repair or a recurrence", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/unit/sub/a.test.ts");
  const flat = JSON.stringify({ test: shallow });
  const deep = JSON.stringify({ test: recursive });
  const duplicate = (first: string, last: string) =>
    `{"scripts":${first},"scr\\u0069pts"\n :${last}}`;
  write("package.json", duplicate(deep, flat));
  commit();
  const badParent = commit(recursive);
  assert.equal(
    inventoryRecurrence(root, commit(shallow), badParent, active),
    false,
  );
  write("package.json", duplicate(flat, deep));
  const badFix = commit();
  assert.equal(
    inventoryRecurrence(root, commit(shallow), badFix, active),
    false,
  );
  const fixed = commit(recursive);
  write(
    "package.json",
    `{"scripts":{"test":${JSON.stringify(recursive)},"test":${JSON.stringify(shallow)}}}`,
  );
  assert.equal(inventoryRecurrence(root, commit(), fixed, active), false);
  assert.equal(inventoryRecurrence(root, commit(shallow), fixed, active), true);
});

test("a real omission for another root or suffix and unsupported scripts stay out", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/unit/sub/a.test.ts");
  write("tests/unit/sub/a.test.js");
  commit(shallow);
  const fixed = commit(recursive);
  for (const command of [
    "node --test 'tests/*.test.ts'",
    "node --test 'tests/unit/*.test.js'",
    "vitest run",
  ]) {
    assert.equal(
      inventoryRecurrence(root, commit(command), fixed, active),
      false,
    );
  }
});

test("recursion must recover all current expected files and at least one real omission", (t) => {
  const { root, write, commit } = repository(t);
  write("tests/unit/top.test.ts");
  const nested = "tests/unit/sub/nested.test.ts";
  write(nested);
  commit(shallow);
  const fixed = commit(recursive);
  unlinkSync(join(root, nested));
  assert.equal(
    inventoryRecurrence(root, commit(shallow), fixed, active),
    false,
  );
  write(nested);
  assert.equal(inventoryRecurrence(root, commit(shallow), fixed, active), true);
  for (const path of [
    "tests/unit/.hidden/a.test.ts",
    "tests/unit/node_modules/a.test.ts",
  ]) {
    write(path);
    assert.equal(
      inventoryRecurrence(root, commit(shallow), fixed, active),
      false,
    );
    unlinkSync(join(root, path));
  }
});
