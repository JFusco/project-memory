import { existsSync, lstatSync, mkdirSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";

export const defaultHome = () =>
  join(homedir(), "Library", "Application Support", "Project Memory");
export function owned(path: string, kind: "dir" | "file" | "socket") {
  const s = lstatSync(path);
  if (
    s.uid !== process.getuid?.() ||
    (s.mode & 0o077) !== 0 ||
    !(kind === "dir"
      ? s.isDirectory()
      : kind === "socket"
        ? s.isSocket()
        : s.isFile() && s.nlink === 1)
  )
    throw Error("Unsafe storage");
}
export function storage(input: string, create = false) {
  const path = resolve(input),
    parent = realpathSync(dirname(path));
  const home = join(parent, path.slice(dirname(path).length));
  for (let p = home; ; p = dirname(p)) {
    if (existsSync(join(p, ".git")) || p.endsWith("/.git"))
      throw Error("Storage must be outside Git");
    if (p === dirname(p)) break;
  }
  if (create && !existsSync(home)) mkdirSync(home, { mode: 0o700 });
  owned(home, "dir");
  return home;
}
