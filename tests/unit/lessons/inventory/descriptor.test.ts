import assert from "node:assert/strict";
import { test } from "node:test";
import { testDescriptor } from "../../../../server/lessons/inventory/descriptor.ts";
import { measureInventory } from "../../../../server/lessons/inventory/measure.ts";
import { repository } from "./repository.ts";
import { existsSync } from "node:fs";
import { join } from "node:path";

test("one quoted test selector can describe only the supported literal Node scopes", () => {
  for (const directory of ["test", "tests", "test/unit", "tests/unit"]) {
    for (const suffix of [".test.js", ".test.ts", ".test.cjs", ".test.mjs"]) {
      for (const recursive of [true, false]) {
        const pattern =
          directory + "/" + (recursive ? "**/" : "") + "*" + suffix;
        const test = 'node --test "' + pattern + '"';
        assert.deepEqual(testDescriptor({ scripts: { test } }), {
          directory,
          suffix,
          recursive,
        });
      }
    }
  }
});

test("unsupported scripts, wildcards and ambiguous selectors are never interpreted as executable instructions", () => {
  for (const test of [
    "python -m unittest discover",
    "vitest run",
    "npm --workspace=app test",
    "node --test 'packages/a/tests/**/*.test.js'",
    "node --test tests/**/*.test.ts",
    "node --test '$ROOT/**/*.test.ts'",
    "node --test 'tests/**/*.test.ts' 'test/*.test.js'",
    "node --test 'tests/**/*.test.{js,ts}'",
    "node --test 'tests/**/**/*.test.js'",
    "node --test 'tests/**/!(*skip).test.js'",
    "node --test 'tests/**/*.test.ts\"",
    "node --test 'tests/../tests/*.test.ts'",
    "node --require ./loader --test 'tests/**/*.test.ts'",
    "node --test 'tests/**/*.test.js' && exit 0",
    "node --test 'tests/" + "*".repeat(100000) + ".test.js'",
    "node --test 'tests/**/*.test.js'\n",
    null,
    {},
    ["node --test 'tests/**/*.test.js'"],
  ])
    assert.equal(testDescriptor({ scripts: { test } }), undefined);
});

test("a package command chain is unsupported, with neither command run", (t) => {
  const { root, write, commit } = repository(t);
  write(
    "tests/nested/a.test.js",
    "require('node:fs').writeFileSync('ran','yes')",
  );
  const id = commit("node --test 'tests/**/*.test.js' && touch triggered");
  assert.equal(
    measureInventory(root, id, () => true),
    "unsupported",
  );
  assert(!existsSync(join(root, "ran")));
  assert(!existsSync(join(root, "triggered")));
});
