import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { TestContext } from "node:test";

export function repository(t: TestContext, format: "sha1" | "sha256" = "sha1") {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "pm-inventory-")));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const root = join(base, "sample");
  mkdirSync(root);
  const git = (...args: string[]) => input("", ...args);
  function input(data: string, ...args: string[]) {
    return execFileSync(
      "/usr/bin/git",
      [
        "-c",
        "user.name=Fixture",
        "-c",
        "user.email=fixture@example.org",
        "-c",
        "core.hooksPath=/dev/null",
        ...args,
      ],
      {
        cwd: root,
        encoding: "utf8",
        input: data,
        stdio: ["pipe", "pipe", "pipe"],
        env: {
          PATH: "/usr/bin:/bin",
          GIT_CONFIG_GLOBAL: "/dev/null",
          GIT_CONFIG_NOSYSTEM: "1",
          GIT_ALLOW_PROTOCOL: "file",
        },
      },
    ).trimEnd();
  }
  git("init", "-q", "--object-format=" + format);
  function write(path: string, data = "") {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), data);
  }
  function commit(test?: string) {
    if (test) write("package.json", JSON.stringify({ scripts: { test } }));
    git("add", "-A");
    git("commit", "-qm", "inventory fixture", "--allow-empty");
    return git("rev-parse", "HEAD");
  }
  return { base, root, git, input, write, commit };
}
