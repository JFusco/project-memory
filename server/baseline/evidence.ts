import type { Identity } from "../projects/identity.ts";
import { clean } from "../privacy/filter.ts";
import { git } from "./source.ts";

// Explicit human review only. Never read working files, commit messages,
// unrelated file contents or links. Suppress the entire preview on a filter hit.
export function evidence(
  repo: Identity,
  revision: string,
  source: string,
  changed: boolean,
) {
  try {
    const flags = ["diff", "--no-ext-diff", "--no-textconv", "--no-renames"];
    if (!changed) {
      const paths = git(
        repo,
        ...flags,
        "--name-only",
        "-z",
        revision,
        repo.revision,
        "--",
      )
        .split("\0")
        .filter(Boolean);
      return { files: paths.length };
    }
    const patch = git(
      repo,
      ...flags,
      "--no-color",
      "--unified=0",
      revision,
      repo.revision,
      "--",
      source,
    );
    const added = patch
      .split("\n")
      .filter((line) => line.startsWith("+") && !line.startsWith("+++ "))
      .map((line) => line.slice(1).trim())
      .filter(Boolean);
    const excerpt = clean(added.join(" "), 16384);
    return { excerpt: excerpt.slice(0, 700), truncated: excerpt.length > 700 };
  } catch {
    // Missing history, oversized diffs and sensitive lines need local inspection.
    return {};
  }
}
