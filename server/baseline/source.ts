import { execFileSync } from "node:child_process";
import type { Identity } from "../projects/identity.ts";

export function git(repo: Identity, ...args: string[]) {
  return metadata(repo, args);
}
function metadata(
  repo: Identity,
  args: string[],
  input?: string,
  maxBuffer = 256 * 1024,
  deadline?: number,
) {
  const timeout =
    deadline === undefined
      ? 1500
      : Math.min(3000, Math.floor(deadline - performance.now()));
  if (timeout <= 0) throw Error("Metadata unavailable");
  return execFileSync("git", ["--no-replace-objects", ...args], {
    encoding: "utf8",
    timeout,
    maxBuffer,
    cwd: repo.root,
    input,
    stdio: [input ? "pipe" : "ignore", "pipe", "ignore"],
    env: {
      PATH: process.env.PATH,
      GIT_OPTIONAL_LOCKS: "0",
      GIT_NO_LAZY_FETCH: "1",
      GIT_ALLOW_PROTOCOL: "",
      GIT_TERMINAL_PROMPT: "0",
    },
  });
}

// Freshness uses only Git metadata. Human review separately requests a bounded diff.
export function documents(repo: Identity, paths: string[], deadline?: number) {
  const found = new Map<string, string>();
  if (!paths.length) return found;
  const listing =
    deadline !== undefined
      ? metadata(
          repo,
          ["ls-tree", "-r", "-z", "HEAD"],
          undefined,
          16 * 1024 * 1024,
          deadline,
        )
      : git(repo, "ls-tree", "-z", repo.revision, "--", ...new Set(paths));
  for (const line of listing.split("\0")) {
    const m = /^100(?:644|755) blob ([0-9a-f]{40,64})\t(.+)$/.exec(line);
    if (m && paths.includes(m[2])) found.set(m[2], m[1]);
  }
  return found;
}

export function stillRelevant(
  repo: Identity,
  revision: string,
  state: boolean,
  deadline?: number,
) {
  if (revision === repo.revision) return true;
  try {
    if (deadline !== undefined) {
      // Supply object names on private stdin. Missing objects fail closed.
      if (
        metadata(
          repo,
          ["rev-list", "--max-count=1", "--stdin"],
          revision + "\n^" + repo.revision + "\n",
          undefined,
          deadline,
        )
      )
        return false;
      return (
        !state ||
        !metadata(
          repo,
          [
            "diff-tree",
            "-r",
            "--stdin",
            "--no-renames",
            "--no-commit-id",
            "--no-ext-diff",
            "--no-textconv",
            "--name-only",
            "--",
            ".",
            ":(exclude)graphify-out",
            ":(exclude)scripts/wiki/graph/data",
            ":(exclude)wiki/connections.md",
            ":(exclude)wiki/journal",
          ],
          revision + " " + repo.revision + "\n",
          undefined,
          deadline,
        )
      );
    }
    git(repo, "merge-base", "--is-ancestor", revision, repo.revision);
    if (state)
      git(
        repo,
        "diff",
        "--quiet",
        "--no-ext-diff",
        "--no-textconv",
        revision,
        repo.revision,
        "--",
        ".",
        ":(exclude)graphify-out",
        ":(exclude)scripts/wiki/graph/data",
        ":(exclude)wiki/connections.md",
        ":(exclude)wiki/journal",
      );
    return true;
  } catch (error) {
    const failure = error as NodeJS.ErrnoException & { status?: number };
    if (
      deadline !== undefined &&
      (typeof failure.status !== "number" || failure.code !== undefined)
    )
      throw error;
    return false;
  }
}
