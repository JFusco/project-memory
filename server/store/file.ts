import { closeSync, fstatSync, lstatSync, openSync } from "node:fs";
import { join } from "node:path";
import { owned, storage } from "../privacy/storage.ts";

const stat = (path: string) => lstatSync(path, { throwIfNoEntry: false });

function checkSidecars(file: string, fresh: boolean) {
  // This store uses rollback journals. Only SQLite may recover a journal
  // belonging to an existing database. Never adopt an orphan on creation.
  for (const suffix of ["-wal", "-shm", "-journal"]) {
    const path = file + suffix;
    if (!stat(path)) continue;
    if (fresh || suffix !== "-journal") throw Error("Conflicting store files");
    owned(path, "file");
  }
}

export function storeFile(
  home: string,
  id: string,
  create: boolean,
  expected?: () => void,
) {
  if (!/^[a-f0-9]{64}$/.test(id)) throw Error("Unknown project");
  const file = join(storage(home, create), id + ".sqlite");
  let original = stat(file);
  const fresh = !original && create;
  if (original?.size === 0) throw Error("Incompatible store");
  if (fresh) {
    checkSidecars(file, true);
    const fd = openSync(file, "wx", 0o600);
    try {
      original = fstatSync(fd);
    } finally {
      closeSync(fd);
    }
  }
  function verify(beforeOpen = false) {
    owned(file, "file");
    const current = lstatSync(file);
    if (
      !original ||
      current.dev !== original.dev ||
      current.ino !== original.ino
    )
      throw Error("Store changed");
    // BEGIN IMMEDIATE can create its own journal on a fresh file.
    checkSidecars(file, fresh && beforeOpen);
    expected?.();
  }
  verify(true);
  return { file, fresh, verify };
}
