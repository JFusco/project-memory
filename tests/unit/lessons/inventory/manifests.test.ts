import assert from "node:assert/strict";
import { test } from "node:test";
import { manifests } from "../../../../server/lessons/inventory/manifests.ts";

const commit = "a".repeat(40);
const blob = "b".repeat(40);
const parent = "c".repeat(40);
const body = JSON.stringify({
  name: "café",
  scripts: { test: "node --test 'tests/**/*.test.ts'" },
});
const record = blob + " blob " + Buffer.byteLength(body) + "\n" + body + "\n";

test("batch boundaries follow byte lengths across Unicode manifests and absent packages", () => {
  assert.deepEqual(
    manifests(Buffer.from(record + parent + ":package.json missing\n"), [
      commit,
      parent,
    ]),
    [
      {
        blob,
        descriptor: { directory: "tests", recursive: true, suffix: ".test.ts" },
      },
      undefined,
    ],
  );
});

test("a truncated, extra or mismatched Git record invalidates the whole batch", () => {
  for (const data of [
    record.slice(0, -1),
    record + record,
    record.replace(" blob ", " tree "),
    record.replace(blob, blob.slice(1)),
    parent + ":package.json missing\n",
  ]) {
    assert.throws(() => manifests(Buffer.from(data), [commit]));
  }
});
