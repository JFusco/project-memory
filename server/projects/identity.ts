import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { realpathSync, statSync } from "node:fs";
import { basename } from "node:path";
import { reservationTimeout } from "./reservation-timeout.ts";
export const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
function identify(dir: string) {
  const name = realpathSync(dir),
    s = statSync(name);
  return digest(JSON.stringify([name, s.dev, s.ino, s.birthtimeMs]));
}
export function identity(cwd: string, deadline?: number) {
  const git = (...args: string[]) =>
    execFileSync("git", ["rev-parse", ...args], {
      cwd,
      timeout: reservationTimeout(deadline),
      ...(deadline === undefined ? {} : { killSignal: "SIGKILL" as const }),
      maxBuffer: 65536,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      env: {
        PATH: process.env.PATH,
        GIT_OPTIONAL_LOCKS: "0",
        GIT_NO_LAZY_FETCH: "1",
        GIT_ALLOW_PROTOCOL: "",
        GIT_TERMINAL_PROMPT: "0",
      },
    }).trimEnd();
  const root = realpathSync(git("--show-toplevel"));
  const repo = {
    root,
    name: basename(root),
    project: identify(git("--path-format=absolute", "--git-common-dir")),
    tree: identify(git("--absolute-git-dir")),
    revision: git("--verify", "HEAD^{commit}"),
  };
  reservationTimeout(deadline);
  return repo;
}
export type Identity = ReturnType<typeof identity>;
