import { isDeepStrictEqual } from "node:util";
import type { catalog } from "./catalog.ts";

// A choice names a position in one complete, unchanged offer.
export function selected(
  before: unknown,
  current: ReturnType<typeof catalog>,
  index: unknown,
) {
  if (!isDeepStrictEqual(before, current)) throw Error("Stale offer");
  if (index === "new") return null;
  const entry =
    typeof index === "number" && Number.isSafeInteger(index)
      ? current[index]
      : undefined;
  if (
    !entry ||
    current.some(
      (row) =>
        row !== entry &&
        row.title.normalize("NFKC").toLowerCase() ===
          entry.title.normalize("NFKC").toLowerCase(),
    )
  )
    throw Error("Indistinguishable choice");
  return entry;
}
