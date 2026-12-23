import { posix } from "node:path";
import type { manifests } from "./manifests.ts";
import { inventoryGit } from "./git.ts";

type Outcome =
  "verified" | "compared" | "contradicted" | "unsupported" | "unavailable";

function included(paths: Set<string>, expected: Set<string>) {
  for (const path of paths) if (!expected.has(path)) return false;
  return true;
}

export function inventory(
  git: ReturnType<typeof inventoryGit>,
  id: string,
  pkg: ReturnType<typeof manifests>[number],
) {
  const paths = git.paths(id, pkg);
  const descriptor = pkg?.descriptor;
  if (!descriptor) return;
  const { directory, suffix, recursive } = descriptor;
  const prefix = directory + "/";
  const expected = new Set<string>();
  const deep = new Set<string>();
  const shallow = new Set<string>();
  const pattern = prefix + "**/*" + suffix;
  for (const path of paths.keys()) {
    if (!path.startsWith(prefix)) throw Error();
    const parts = path.split("/");
    if (parts.length > 64 || parts.some((p) => !p || p === "." || p === ".."))
      throw Error();

    // The reference population is based on regular tracked filenames at
    // every depth. Compute the two selections separately from that rule.
    if (path.endsWith(suffix)) expected.add(path);
    // Node's test runner prunes dependency directories even when its
    // quoted glob alone would match a tracked file inside one.
    if (parts.includes("node_modules")) continue;
    if (posix.matchesGlob(path, pattern)) deep.add(path);
    if (posix.matchesGlob(path, prefix + "*" + suffix)) shallow.add(path);
  }
  if ((recursive && !included(deep, expected)) || !included(shallow, expected))
    throw Error();
  return {
    ...descriptor,
    paths,
    expected,
    recursiveComplete: deep.size === expected.size && included(expected, deep),
    missed: !included(expected, shallow),
  };
}

export function compareInventory(
  git: ReturnType<typeof inventoryGit>,
  comparison: ReturnType<typeof git.comparison>,
): Outcome {
  const { id, parent } = comparison;
  const after = inventory(git, id, comparison.after);
  if (!after) return "unsupported";
  if (!after.expected.size) return "unavailable";
  if (!after.recursive || !after.recursiveComplete || !after.missed)
    return "contradicted";

  const before = parent && inventory(git, parent, comparison.before);
  if (
    before &&
    !before.recursive &&
    before.missed &&
    before.directory === after.directory &&
    before.suffix === after.suffix &&
    before.expected.size === after.expected.size &&
    included(before.expected, after.expected) &&
    Array.from(before.expected).every(
      (path) => before.paths.get(path) === after.paths.get(path),
    )
  )
    return "verified";

  // A shallow search can miss nested files even if no script ever changed.
  return "compared";
}

export function measureInventory(
  root: string,
  revision: string,
  active: () => boolean,
): Outcome {
  try {
    const git = inventoryGit(root, revision, active);
    const outcome = compareInventory(git, git.comparison());
    git.checkHead();
    return outcome;
  } catch {
    return "unavailable";
  }
}
