import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  constants,
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, sep } from "node:path";
import sqlite, { DatabaseSync } from "node:sqlite";
import { storage } from "../../../../server/privacy/storage.ts";
import {
  compatible,
  hash,
  identity,
  reserved,
  temporary,
  type Source,
} from "./inventory.ts";

export type { Source };

type Generation = {
  readonly id: string;
  readonly root: string;
  readonly files: readonly Source[];
};

// Only this rehearsal's completed capture can authorize a working copy.
// The manifest on disk is evidence, never a source of paths or authority.
const completed = new WeakMap<
  Generation,
  {
    originals: Source[];
    pins: string[];
    manifest: string;
    physical: string;
  }
>();

function fresh(root: string, entries: readonly Source[]) {
  temporary(root);
  assert.equal(storage(dirname(root)), dirname(root));
  for (const { file } of entries)
    assert.ok(!root.startsWith(dirname(file) + sep), "Nested destination");
  const folders = {
    project: join(root, "data"),
    roster: join(root, "installation"),
    queue: join(root, "installation", "Unassigned"),
  };
  for (const path of [root, ...Object.values(folders)])
    mkdirSync(path, { mode: 0o700 });
  return entries.map((s) => ({
    ...s,
    file: join(folders[s.role], basename(s.file)),
  }));
}

function evidence(s: Source) {
  return { ...s, physical: identity(s.file), hash: hash(readFileSync(s.file)) };
}

function manifest(generation: Generation, pins: string[]) {
  const { id, files } = generation;
  return JSON.stringify({ version: 1, id, pins, files: files.map(evidence) });
}

function check(generation: Generation, pins: string[]) {
  const expected = completed.get(generation);
  assert.ok(expected, "Unknown generation");
  const { root, files } = generation;
  const path = join(root, "manifest.json");
  assert.equal(identity(path), expected.physical);
  assert.equal(readFileSync(path, "utf8"), expected.manifest);
  assert.deepEqual(
    readdirSync(root, { recursive: true }).sort(),
    [
      "manifest.json",
      "data",
      "installation",
      join("installation", "Unassigned"),
      ...files.map(({ file }) => file.slice(root.length + 1)),
    ].sort(),
  );
  assert.equal(
    manifest(generation, pins),
    expected.manifest,
    "Mixed generation",
  );
}

const exclusive = { flag: "wx", mode: 0o600 };

export async function capture(
  sources: Source[],
  destination: string,
): Promise<Generation> {
  const originals = structuredClone(sources);
  return reserved(originals, async (pins) => {
    const files = fresh(destination, originals);
    const copies: ReturnType<typeof evidence>[] = [];
    for (const [i, source] of originals.entries()) {
      const target = files[i];
      // sqlite.backup overwrites an existing destination. Reserve a fresh
      // private file and require the same physical object when it finishes.
      writeFileSync(target.file, "", exclusive);
      const created = identity(target.file);
      const db = new DatabaseSync(source.file, { readOnly: true, timeout: 0 });
      try {
        await sqlite.backup(db, target.file);
      } finally {
        db.close();
      }
      assert.equal(identity(target.file), created);
      const copy = new DatabaseSync(target.file, {
        readOnly: true,
        timeout: 0,
      });
      try {
        compatible(copy, target);
      } finally {
        copy.close();
      }
      copies.push(evidence(target));
      Object.freeze(target);
    }
    return () => {
      const generation = Object.freeze({
        id: randomUUID(),
        root: destination,
        files: Object.freeze(files),
      });
      assert.deepEqual(files.map(evidence), copies);
      const text = manifest(generation, pins);
      const path = join(destination, "manifest.json");
      writeFileSync(path, text, exclusive);
      completed.set(generation, {
        originals,
        pins,
        manifest: text,
        physical: identity(path),
      });
      return generation;
    };
  });
}

export async function restore(
  generation: Generation,
  destination: string,
): Promise<Source[]> {
  const expected = completed.get(generation);
  assert.ok(expected, "Unknown generation");
  assert.ok(
    !destination.startsWith(generation.root + sep),
    "Nested destination",
  );
  return reserved(expected.originals, async (pins) => {
    assert.deepEqual(pins, expected.pins, "Stale originals");
    check(generation, pins);
    const files = fresh(destination, expected.originals);
    for (const [i, target] of files.entries()) {
      const { file } = generation.files[i];
      copyFileSync(file, target.file, constants.COPYFILE_EXCL);
      assert.equal(evidence(target).hash, evidence(generation.files[i]).hash);
    }
    const restored = files.map(evidence);
    return () => {
      check(generation, pins);
      assert.deepEqual(files.map(evidence), restored);
      return files;
    };
  });
}
