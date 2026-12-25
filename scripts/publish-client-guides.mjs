import {
  accessSync,
  chmodSync,
  constants,
  lstatSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";

// Prepare both replacements before publishing either one. Preserve an
// original for rollback if a later rename fails. Never undo another edit.
export function publish(changes) {
  const staged = [];
  const installed = [];
  try {
    for (const change of changes) {
      const { path, stat, text } = change;
      accessSync(path, constants.W_OK);
      const dir = mkdtempSync(join(dirname(path), ".client-setup-"));
      const next = join(dir, "next");
      const prior = join(dir, "prior");
      const item = { ...change, dir, next, prior };
      staged.push(item);
      writeFileSync(next, text, { flag: "wx" });
      chmodSync(next, stat.mode & 0o777);
      item.replacement = lstatSync(next);
    }
    for (const item of staged) {
      writeFileSync(item.prior, item.source, { flag: "wx" });
      chmodSync(item.prior, item.stat.mode & 0o777);
      if (!unchanged(item.path, item.stat, item.source))
        throw Error("Document changed during generation: " + item.file);
      renameSync(item.next, item.path);
      installed.push(item);
    }
  } catch (error) {
    for (const item of installed.reverse()) {
      item.keep = true;
      if (!unchanged(item.path, item.replacement, item.text))
        throw Error("Document changed. Original saved at " + item.prior);
      renameSync(item.prior, item.path);
      item.keep = false;
    }
    throw error;
  } finally {
    for (const item of staged)
      if (!item.keep) rmSync(item.dir, { recursive: true, force: true });
  }
}

function unchanged(path, expected, text) {
  const current = lstatSync(path);
  return (
    current.dev === expected.dev &&
    current.ino === expected.ino &&
    current.mode === expected.mode &&
    current.nlink === 1 &&
    realpathSync(path) === path &&
    readFileSync(path, "utf8") === text
  );
}
