import { posix } from "node:path";
import type { manifests } from "./manifests.ts";
import { inventoryGit } from "./git.ts";

type Outcome =
  "verified" | "compared" | "contradicted" | "unsupported" | "unavailable";

function included(paths: Set<string>, expected: Set<string>) {
  for (const path of paths) if (!expected.has(path)) return false;
  return true;
}

function inventory(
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
  const selected = new Set<string>();
  const shallow = new Set<string>();
  const pattern = prefix + (recursive ? "**/" : "") + "*" + suffix;
  for (const path of paths) {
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
    if (posix.matchesGlob(path, pattern)) selected.add(path);
    if (posix.matchesGlob(path, prefix + "*" + suffix)) shallow.add(path);
  }
  if (!included(selected, expected) || !included(shallow, expected))
    throw Error();
  return {
    ...descriptor,
    expected,
    complete: included(expected, selected),
    missed: !included(expected, shallow),
  };
}

function compare(
  git: ReturnType<typeof inventoryGit>,
  revision: string,
): Outcome {
  const parent = git.checkHead();
  const [current, previous] = git.packages(parent);
  const after = inventory(git, revision, current);
  if (!after) return "unsupported";
  if (!after.expected.size) return "unavailable";
  if (!after.recursive || !after.complete || !after.missed)
    return "contradicted";

  const before = parent && inventory(git, parent, previous);
  if (
    before &&
    !before.recursive &&
    !before.complete &&
    before.directory === after.directory &&
    before.suffix === after.suffix &&
    before.expected.size === after.expected.size &&
    included(before.expected, after.expected)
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
    const outcome = compare(git, revision);
    git.checkHead();
    return outcome;
  } catch {
    return "unavailable";
  }
}
