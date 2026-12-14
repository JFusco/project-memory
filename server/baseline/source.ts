import { execFileSync } from "node:child_process";
import type { Identity } from "../projects/identity.ts";

export function git(repo: Identity, ...args: string[]) {
  return execFileSync(
    "git",
    ["--no-replace-objects", "-C", repo.root, ...args],
    {
      encoding: "utf8",
      timeout: 1500,
      maxBuffer: 256 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
      env: {
        PATH: process.env.PATH,
        GIT_OPTIONAL_LOCKS: "0",
        GIT_NO_LAZY_FETCH: "1",
      },
    },
  );
}

// Freshness uses only Git metadata. Human review separately requests a bounded diff.
export function documents(repo: Identity, paths: string[]) {
  const found = new Map<string, string>();
  if (!paths.length) return found;
  for (const line of git(
    repo,
    "ls-tree",
    "-z",
    repo.revision,
    "--",
    ...new Set(paths),
  ).split("\0")) {
    const m = /^100(?:644|755) blob ([0-9a-f]{40,64})\t(.+)$/.exec(line);
    if (m) found.set(m[2], m[1]);
  }
  return found;
}

export function stillRelevant(
  repo: Identity,
  revision: string,
  state: boolean,
) {
  if (revision === repo.revision) return true;
  try {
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
  } catch {
    return false;
  }
}
