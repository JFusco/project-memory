import assert from "node:assert/strict";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { storeFile } from "../../../server/store/file.ts";
import { access } from "../../../server/store/access.ts";
const id = "a".repeat(64);
function location(t: TestContext) {
  const home = mkdtempSync(join(tmpdir(), "store-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  return { home, file: join(home, id + ".sqlite") };
}

test("only the exclusive creator may initialize a file", (t) => {
  const { home, file } = location(t);
  const owner = storeFile(home, id, true);
  assert.equal(owner.fresh, true);
  assert.throws(
    () => access(home, id, () => assert.fail(), true),
    /Incompatible store/,
  );
  assert.equal(readFileSync(file).length, 0);
  renameSync(file, file + ".first");
  writeFileSync(file, "replacement", { mode: 0o600 });
  assert.throws(() => owner.verify(), /Store changed/);
  assert.equal(readFileSync(file, "utf8"), "replacement");
});

test("refuse orphan sidecars before creating the database", (t) => {
  for (const suffix of ["-wal", "-shm", "-journal"]) {
    const { home, file } = location(t);
    writeFileSync(file + suffix, "orphan", { mode: 0o600 });
    assert.throws(
      () => access(home, id, () => assert.fail(), true),
      /Conflicting store files/,
    );
    assert.equal(existsSync(file), false);
    assert.equal(readFileSync(file + suffix, "utf8"), "orphan");
  }
});

test("refuse WAL and SHM sidecars next to an existing store", (t) => {
  for (const suffix of ["-wal", "-shm"]) {
    const { home, file } = location(t);
    writeFileSync(file, "example", { mode: 0o600 });
    const before = readFileSync(file);
    writeFileSync(file + suffix, "conflict", { mode: 0o600 });
    assert.throws(
      () => storeFile(home, id, false),
      /Conflicting store files/,
      suffix,
    );
    assert.deepEqual(readFileSync(file), before, suffix);
    assert.equal(readFileSync(file + suffix, "utf8"), "conflict");
  }
});

test("a dangling journal link cannot be treated as absent", (t) => {
  const { home, file } = location(t);
  writeFileSync(file, "example", { mode: 0o600 });
  symlinkSync(file + ".missing", file + "-journal");
  assert.throws(() => storeFile(home, id, true), /Unsafe storage/);
});
