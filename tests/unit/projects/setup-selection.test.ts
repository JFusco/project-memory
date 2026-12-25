import assert from "node:assert/strict";
import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  renameSync,
  symlinkSync,
} from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { setupSelection } from "../../../server/projects/setup-selection.ts";
import { fixture } from "../../fixture.ts";

test("setup requires the actual checkout root and private saved folder", (t) => {
  const { root, home, repo } = fixture(t);
  const checkout = repo.root;
  const subfolder = join(checkout, "src");
  mkdirSync(subfolder, { mode: 0o700 });
  symlinkSync(checkout, join(root, "alias"));
  symlinkSync(root, join(root, "parent"));
  symlinkSync(home, join(root, "saved"));
  for (const input of [
    { checkout: join(root, "alias"), home },
    { checkout: subfolder, home },
    { checkout: checkout + "/.", home },
    { checkout, home: join(root, "parent", "data") },
    { checkout, home: join(root, "saved") },
    { checkout, home: subfolder },
    { checkout, home, enable: true },
  ])
    assert.throws(() => setupSelection(input));
});

test("setup binds a private folder before any project store exists", (t) => {
  const { root, repo, home } = fixture(t);
  const saved = join(root, "empty");
  mkdirSync(saved, { mode: 0o700 });
  const read = () =>
    setupSelection({ checkout: repo.root, home: saved }).physical;
  const original = read();
  assert.deepEqual(readdirSync(saved), []);
  const file = repo.project + ".sqlite";
  renameSync(join(home, file), join(saved, file));
  const populated = read();
  assert.notEqual(populated, original);
  renameSync(saved, join(root, "old"));
  mkdirSync(saved, { mode: 0o700 });
  assert.notEqual(read(), original);
  renameSync(join(root, "old", file), join(saved, file));
  assert.notEqual(read(), populated);
  copyFileSync(join(saved, file), join(saved, "replacement"));
  const before = read();
  renameSync(join(saved, "replacement"), join(saved, file));
  assert.notEqual(read(), before);
});

test("a replacement checkout cannot inherit the selection by keeping the same Git directory and revision", (t) => {
  const { root, repo, home } = fixture(t);
  const read = () => setupSelection({ checkout: repo.root, home });
  const original = read();
  const prior = join(root, "prior");
  renameSync(repo.root, prior);
  assert.throws(read);
  mkdirSync(repo.root);
  renameSync(join(prior, ".git"), join(repo.root, ".git"));
  assert.notEqual(read().checkoutId, original.checkoutId);
});

test("the default activity home cannot be selected as a saved folder", (t) => {
  const { root, repo } = fixture(t);
  const previous = process.env.HOME;
  t.after(() => {
    if (previous === undefined) delete process.env.HOME;
    else process.env.HOME = previous;
  });
  process.env.HOME = root;
  const home = join(root, "Library", "Application Support", "Project Memory");
  mkdirSync(home, { recursive: true, mode: 0o700 });
  assert.throws(
    () => setupSelection({ checkout: repo.root, home }),
    /Default home/,
  );
});
