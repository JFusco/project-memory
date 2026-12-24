import {
  closeSync,
  constants,
  fstatSync,
  lstatSync,
  openSync,
  readSync,
  readdirSync,
} from "node:fs";
import { basename, dirname, join } from "node:path";
import { owned, storage } from "../privacy/storage.ts";

// A super-journal contains two NUL-terminated rollback journal names.
// SQLite may leave an empty or complete orphan on interruption. Keep it
// private and untouched. Only SQLite can determine whether to roll back.
const suffix = /^-mj[0-9A-F]{6}9[0-9A-F]{2}$/;
const magic = Buffer.from("d9d505f920a163d7", "hex");
const stat = (name: string) => lstatSync(name, { throwIfNoEntry: false });

function tail(path: string, limit: number, device: number) {
  owned(path, "file");
  const before = lstatSync(path);
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const s = fstatSync(fd);
    if (
      s.dev !== device ||
      s.ino !== before.ino ||
      !s.isFile() ||
      s.nlink !== 1 ||
      (s.mode & 0o077) !== 0 ||
      s.uid !== process.getuid?.()
    )
      throw Error("Unsafe journal");
    const bytes = Buffer.alloc(Math.min(limit, s.size));
    if (
      readSync(fd, bytes, 0, bytes.length, s.size - bytes.length) !==
      bytes.length
    )
      throw Error("Unreadable journal");
    return bytes;
  } finally {
    closeSync(fd);
  }
}

export type JournalPair = { main: string; queue: string };
export type JournalContext = JournalPair | "queue";

// Match SQLite's read-only recovery error used by the store readers.
export function journalRecovery(message = "Recovery needed") {
  return Object.assign(Error(message), { errcode: 776 });
}

// An ordinary reader or intake writer knows only one file. Never let SQLite
// follow an untrusted pointer to a second file on that authority alone.
export function checkReference(file: string, context?: JournalContext) {
  try {
    const end = tail(file + "-journal", 16, lstatSync(file).dev);
    if (end.length !== 16 || !end.subarray(-8).equals(magic)) return;
    if (context === "queue") throw Error();
    if (!context) {
      // A deleted master marks a completed commit. Only the authorized
      // project can establish absence in its own directory. A queue-only
      // opener cannot search for the project named in the journal.
      const master = reference(file, file, lstatSync(file).dev);
      if (
        master &&
        !readdirSync(dirname(file)).some(
          (entry) => entry.toLowerCase() === basename(master).toLowerCase(),
        )
      )
        return;
      throw Error();
    }
    if (context.main !== file && context.queue !== file) throw Error();
    checkLessonJournals(context.main, context.queue);
  } catch {
    throw journalRecovery();
  }
}

function reference(file: string, main: string, device: number) {
  const path = file + "-journal";
  if (!stat(path)) return;
  // Only the optional super-journal pointer at the end is relevant. No
  // database pages are parsed. A missing super-journal may mean commit.
  const bytes = tail(path, Buffer.byteLength(main) + 12 + 16, device);
  if (bytes.length < 16 || !bytes.subarray(-8).equals(magic)) return;
  if (
    bytes.readUInt32BE(bytes.length - 16) !== Buffer.byteLength(main) + 12 ||
    bytes.length !== Buffer.byteLength(main) + 12 + 16 ||
    !bytes.subarray(0, -28).equals(Buffer.from(main))
  )
    throw Error("Unexpected journal");
  // SQLite sums signed bytes. Reject a damaged pointer before either
  // participant could interpret a different commit boundary.
  const checksum = bytes
    .subarray(0, -16)
    .reduce((n, b) => n + (b > 127 ? b - 256 : b), 0);
  if (bytes.readUInt32BE(bytes.length - 12) !== checksum >>> 0)
    throw Error("Damaged journal");
  const end = bytes.subarray(-28, -16).toString("utf8");
  if (!suffix.test(end)) throw Error("Unexpected journal");
  return main + end;
}

export function checkLessonJournals(main: string, queue: string) {
  try {
    const expected = Buffer.from(main + "-journal\0" + queue + "-journal\0");
    const device = lstatSync(main).dev;
    for (const file of [main, queue]) {
      owned(file, "file");
      if (
        storage(dirname(file)) !== dirname(file) ||
        lstatSync(file).dev !== device
      )
        throw Error();
    }
    const first = reference(main, main, device);
    const second = reference(queue, main, device);
    if (first && second && first !== second) throw Error();
    for (const file of [main, queue]) {
      const directory = dirname(file);
      const name = basename(file);
      for (const entry of readdirSync(directory)) {
        if (!entry.toLowerCase().startsWith(name + "-mj")) continue;
        if (
          file !== main ||
          !entry.startsWith(name) ||
          !suffix.test(entry.slice(name.length))
        )
          throw Error();
        const master = join(directory, entry);
        const body = tail(master, expected.length + 1, device);
        if (!body.length && master !== first && master !== second) continue;
        if (!body.equals(expected)) throw Error();
      }
    }
  } catch {
    throw journalRecovery();
  }
}
