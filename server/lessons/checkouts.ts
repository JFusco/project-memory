import { basename, isAbsolute, normalize } from "node:path";
import { clean } from "../privacy/filter.ts";
import { cutoff } from "../retention/expire.ts";
import type { Store } from "../store/access.ts";
import { learningEpoch } from "../projects/learning.ts";
import { retainedReports, retainedWhere } from "./retained.ts";

export function lessonCheckouts(s: Store, project: string) {
  if (!learningEpoch(s, project)) throw Error();
  const rows = s.db
    .prepare(
      `SELECT u.tree,u.root ${retainedReports} WHERE ${retainedWhere}
     ORDER BY u.tree LIMIT 201`,
    )
    .all(cutoff(s.now));
  if (rows.length > 200) throw Error();
  const roots = new Map<string, string>();
  for (const { tree, root } of rows) {
    if (
      typeof tree !== "string" ||
      !/^[0-9a-f]{64}$/.test(tree) ||
      typeof root !== "string" ||
      !isAbsolute(root) ||
      normalize(root) !== root ||
      /[\p{Cc}\p{Cf}]/u.test(root) ||
      (roots.has(tree) && roots.get(tree) !== root)
    )
      throw Error();
    roots.set(tree, root);
  }
  return roots;
}

export function checkoutName(root: string) {
  try {
    const name = clean(basename(root), 100);
    if (/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u.test(name)) return name;
  } catch {
    // The digest identifies the checkout even when its label is private.
  }
  return "Checkout";
}
