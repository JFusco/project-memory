import { execFileSync } from "node:child_process";
const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
for (const path of git(
  "diff",
  "--cached",
  "--name-only",
  "--diff-filter=ACMRT",
  "-z",
)
  .split("\0")
  .filter(Boolean)) {
  if (
    (/(^|\/)sessions(\/|$)/i.test(path) &&
      !/^(server|tests\/unit)\/sessions\/[a-z-]+(?:\.test)?\.ts$/.test(path)) ||
    /(^|\/)(\.state|\.env[^/]*|transcripts|private|auth\.json|.*\.(?:db|sqlite|log|pem|key|jsonl)(-.+)?)($|\/)/i.test(
      path,
    )
  )
    throw Error("Restricted staged path");
  const content = git("show", ":" + path);
  if (
    /(?:gh[pousr]_|github_pat_|sk-(?:proj-)?)[\w-]{20,}|-----BEGIN (?:\w+ )?PRIVATE KEY-----|\/Users\/[^/\s]+\/|SQLite format 3\0/i.test(
      content,
    )
  )
    throw Error("Restricted staged content in " + path);
}
