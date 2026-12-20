import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fixture } from "../../fixture.ts";

const text = readFileSync("wiki/topics/first-message.md", "utf8");
const start = "<!-- project-memory:start -->";
const end = "<!-- project-memory:end -->";
const block = text.slice(
  text.indexOf(start),
  text.indexOf(end) + end.length + 1,
);

test("the single marked block matches the reviewed static wording", () => {
  assert.equal(text.split(start).length, 2);
  assert.equal(text.split(end).length, 2);
  assert.equal(
    createHash("sha256").update(block).digest("hex"),
    "f43537e2124210a90dfe2ae6199ec21b1facda465766b173cf3edc964fd1eecf",
  );
  assert.doesNotMatch(
    block,
    /\d|https?:|@|\x60|[\\/]|\b(?:session|receipt|provider|timestamp)\b/i,
  );
});

test("the project carries the reviewed task block once in its shared instructions", () => {
  const guide = readFileSync("AGENTS.md", "utf8").replaceAll("\r\n", "\n");
  assert.equal(guide.split(start).length, 2);
  assert.equal(guide.split(end).length, 2);
  assert.ok(guide.includes(block));
});

for (const eol of ["\n", "\r\n"]) {
  test(
    "a disposable instruction edit preserves imports and wiki bytes with " +
      JSON.stringify(eol),
    (t) => {
      const { repo } = fixture(t, false);
      const file = join(repo.root, "AGENTS.md"),
        config = join(repo.root, "CLAUDE.md");
      const original = [
        "# Example project",
        "",
        "Preserve this paragraph.",
        "<!-- wiki-skill:start -->",
        "Keep this section.",
        "<!-- wiki-skill:end -->",
      ].join(eol);
      const imported = ["# Local rules", "@AGENTS.md", ""].join(eol);
      writeFileSync(file, original);
      writeFileSync(config, imported);
      const add = eol + eol + block.replaceAll("\n", eol);
      const later = eol + "Independent edit." + eol;
      writeFileSync(file, add, { flag: "a" });
      const inserted = readFileSync(file, "utf8");
      assert.equal(inserted, original + add);
      assert.equal(inserted.split(start).length, 2);
      assert.ok(
        inserted.indexOf(start) > inserted.indexOf("<!-- wiki-skill:end -->"),
      );
      assert.equal(readFileSync(config, "utf8"), imported);
      writeFileSync(file, later, { flag: "a" });
      const current = readFileSync(file, "utf8");
      assert.equal(current.split(add).length, 2);
      writeFileSync(file, current.replace(add, ""));
      assert.deepEqual(readFileSync(file), Buffer.from(original + later));
      assert.deepEqual(readFileSync(config), Buffer.from(imported));
    },
  );
}
