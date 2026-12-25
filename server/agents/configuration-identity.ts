import { createHash } from "node:crypto";
import {
  closeSync,
  constants,
  fstatSync,
  lstatSync,
  openSync,
  readSync,
  realpathSync,
  type BigIntStats,
} from "node:fs";
import { dirname } from "node:path";
import { safeDesktopPath } from "../projects/desktop-sources.ts";
import { physicalFiles } from "../store/proposal-roster.ts";

function parent(folder: string) {
  if (
    realpathSync.native(folder) !== folder ||
    !lstatSync(folder).isDirectory()
  )
    throw Error();
  return physicalFiles(folder);
}

function version(s: BigIntStats) {
  if (
    !s.isFile() ||
    s.nlink !== 1n ||
    Number(s.uid) !== process.getuid?.() ||
    s.size > 1024n * 1024n
  )
    throw Error();
  return [
    s.dev,
    s.ino,
    s.birthtimeNs,
    s.ctimeNs,
    s.mtimeNs,
    s.size,
    s.mode,
  ].join("/");
}

// Fingerprint opaque bytes. A setup preview never parses or returns client settings.
function fingerprint(path: string, original: BigIntStats) {
  const stamp = version(original);
  if (realpathSync.native(path) !== path) throw Error();
  const fd = openSync(
    path,
    constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
  );
  try {
    if (version(fstatSync(fd, { bigint: true })) !== stamp) throw Error();
    const bytes = Buffer.alloc(Number(original.size));
    let offset = 0;
    while (offset < bytes.length) {
      const count = readSync(fd, bytes, offset, bytes.length - offset, offset);
      if (!count) throw Error();
      offset += count;
    }
    if (
      version(fstatSync(fd, { bigint: true })) !== stamp ||
      version(lstatSync(path, { bigint: true })) !== stamp ||
      realpathSync.native(path) !== path
    )
      throw Error();
    return createHash("sha256")
      .update(stamp)
      .update("\0")
      .update(bytes)
      .digest("hex");
  } finally {
    closeSync(fd);
  }
}

export function configurationIdentity(path: string) {
  try {
    if (!safeDesktopPath(path)) throw Error();
    const folder = dirname(path);
    const directory = parent(folder);
    const s = lstatSync(path, { bigint: true, throwIfNoEntry: false });
    const digest = s ? fingerprint(path, s) : null;
    if (
      parent(folder) !== directory ||
      (!s && lstatSync(path, { throwIfNoEntry: false }))
    )
      throw Error();
    return Object.freeze({ path, directory, present: !!s, digest });
  } catch {
    throw Error("Unsafe configuration target");
  }
}
