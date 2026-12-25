import { lstatSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { fields } from "../privacy/filter.ts";
import { isolatedHome } from "../privacy/isolated.ts";
import { owned } from "../privacy/storage.ts";
import { physicalFiles } from "../store/proposal-roster.ts";
import { checkoutIdentity } from "./checkout.ts";
import { safeDesktopPath } from "./desktop-sources.ts";

// Bind a physical folder even before it holds a project database. Setup
// neither opens the store nor assumes the project has enabled learning.
export function setupSelection(raw: unknown) {
  const { checkout, home } = fields(raw, ["checkout", "home"]);
  if (
    typeof checkout !== "string" ||
    !safeDesktopPath(checkout) ||
    typeof home !== "string" ||
    !safeDesktopPath(home) ||
    realpathSync.native(checkout) !== checkout ||
    realpathSync.native(home) !== home ||
    isolatedHome(home) !== home
  )
    throw Error("Invalid setup selection");
  const { repo, checkoutId, revisionId } = checkoutIdentity(checkout);
  if (repo.root !== checkout) throw Error("Select the checkout root");
  const file = join(home, repo.project + ".sqlite");
  const present = lstatSync(file, { throwIfNoEntry: false });
  if (present) owned(file, "file");
  return Object.freeze({
    checkout,
    home,
    checkoutId,
    revisionId,
    physical: present ? physicalFiles(home, file) : physicalFiles(home),
  });
}
