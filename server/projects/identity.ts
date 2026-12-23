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
  // Keep every before/after check under admission's single deadline.
  // A separate Git process per field can exhaust it with linked worktrees.
  const lines =
    deadline === undefined
      ? [
          git("--show-toplevel"),
          git("--path-format=absolute", "--git-common-dir"),
          git("--absolute-git-dir"),
          git("--verify", "HEAD^{commit}"),
        ]
      : git(
          "--show-toplevel",
          "--path-format=absolute",
          "--git-common-dir",
          "--absolute-git-dir",
          "--verify",
          "HEAD^{commit}",
        ).split("\n");
  const [top, common, tree, revision] = lines;
  if (
    lines.length !== 4 ||
    !top ||
    !common ||
    !tree ||
    !revision ||
    [top, common, tree].some((path) => path !== path.trimEnd())
  )
    throw Error("Invalid checkout");
  const root = realpathSync(top);
  const repo = {
    root,
    name: basename(root),
    project: identify(common),
    tree: identify(tree),
    revision,
  };
  reservationTimeout(deadline);
  return repo;
}
export type Identity = ReturnType<typeof identity>;
