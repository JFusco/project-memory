import assert from "node:assert/strict";
import fs, {
  copyFileSync,
  linkSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  symlinkSync,
  truncateSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { configurationIdentity } from "../../../server/agents/configuration-identity.ts";

function selection(t: TestContext) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "pm-preview-")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const folder = join(root, "client");
  mkdirSync(folder);
  return { root, folder, file: join(folder, "settings.json") };
}

test("preview distinguishes missing, empty, edited and replaced files without exposing contents", (t) => {
  const { file, folder } = selection(t);
  const absent = configurationIdentity(file);
  assert.equal(absent.present, false);
  assert.deepEqual(readdirSync(folder), []);
  writeFileSync(file, "");
  const empty = configurationIdentity(file);
  assert.equal(empty.present, true);
  writeFileSync(file, "fixture one");
  const first = configurationIdentity(file);
  assert.equal(first.path, file);
  assert.doesNotMatch(JSON.stringify(first), /fixture one/);
  assert.deepEqual(first, configurationIdentity(file));
  assert.notDeepEqual(first, empty);
  writeFileSync(file, "fixture two");
  const edited = configurationIdentity(file);
  assert.notDeepEqual(first, edited);
  copyFileSync(file, file + ".new");
  renameSync(file + ".new", file);
  assert.notDeepEqual(edited, configurationIdentity(file));
  assert.equal(readFileSync(file, "utf8"), "fixture two");
  assert.deepEqual(readdirSync(folder), ["settings.json"]);
});

test("an absent target still binds its physical folder and rejects alternate paths", (t) => {
  const { file, folder, root } = selection(t);
  const initial = configurationIdentity(file);
  renameSync(folder, folder + "-old");
  assert.throws(() => configurationIdentity(file));
  mkdirSync(folder);
  assert.notDeepEqual(initial, configurationIdentity(file));
  symlinkSync(folder, join(root, "alias"));
  for (const candidate of [
    join(root, "alias", "settings.json"),
    folder + "/./settings.json",
    folder + "/../client/settings.json",
    "settings.json",
    file + "/",
    file + "\n",
    file + "\ud800",
  ]) {
    assert.throws(
      () => configurationIdentity(candidate),
      /^Error: Unsafe configuration target$/,
    );
  }
});

test("refuse non-files, links and oversized settings without falling back to absence", (t) => {
  const { file, folder } = selection(t);
  assert.throws(() => configurationIdentity(folder));
  const other = file + ".other";
  symlinkSync(other, file);
  assert.throws(() => configurationIdentity(file));
  writeFileSync(other, "fixture");
  assert.throws(() => configurationIdentity(file));
  unlinkSync(file);
  linkSync(other, file);
  assert.throws(() => configurationIdentity(file));
  unlinkSync(other);
  truncateSync(file, 1024 * 1024 + 1);
  assert.throws(() => configurationIdentity(file));
});

test("a partial settings read still fingerprints every byte", (t) => {
  const { file } = selection(t);
  writeFileSync(file, "fixture text");
  const full = configurationIdentity(file);
  const read = fs.readSync;
  let calls = 0;
  t.mock.method(
    fs,
    "readSync",
    (
      fd: number,
      buffer: Buffer,
      offset: number,
      length: number,
      position: number,
    ) => {
      ++calls;
      return read(fd, buffer, offset, Math.min(3, length), position);
    },
  );
  syncBuiltinESMExports();
  try {
    assert.deepEqual(configurationIdentity(file), full);
    assert.ok(calls > 1);
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
});
