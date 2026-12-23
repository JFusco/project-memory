import { inventoryGit } from "./git.ts";
import { compareInventory, inventory } from "./measure.ts";

// The historical repair and the present omission must be independently
// reproducible. Test files may have changed since the repair.
export function inventoryRecurrence(
  root: string,
  current: string,
  fixed: string,
  active: () => boolean,
  deadline?: number,
): boolean {
  try {
    const git = inventoryGit(root, current, active, deadline);
    const comparison = git.comparison(fixed);
    const repaired = comparison.after?.descriptor;
    const latest = comparison.latest?.descriptor;
    if (
      !repaired?.recursive ||
      !latest ||
      latest.recursive ||
      latest.directory !== repaired.directory ||
      latest.suffix !== repaired.suffix
    )
      return false;
    if (compareInventory(git, comparison) !== "verified") return false;
    const now = inventory(git, current, comparison.latest);
    if (!now?.missed || !now.recursiveComplete) return false;
    git.checkHead();
    return true;
  } catch {
    return false;
  }
}
