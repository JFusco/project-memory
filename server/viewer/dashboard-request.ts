import { isAbsolute } from "node:path";
import { fields } from "../privacy/filter.ts";
import { isolatedHome } from "../privacy/isolated.ts";
import { defaultHome } from "../privacy/storage.ts";

const operations = {
  lessons: [],
  catalog: [],
  permissions: [],
  clientActivity: [],
  handoff: ["entries", "index"],
  explorer: ["offset"],
  records: ["filter", "query", "kind", "offset"],
  record: ["filter", "query", "kind", "id"],
  daily: ["tree", "task"],
  baseline: [],
};

export function dashboardRequest(data: unknown) {
  const action = (data as Record<string, unknown>)?.action;
  if (typeof action !== "string" || !Object.hasOwn(operations, action))
    throw Error();
  const input = fields(data, [
    "action",
    "checkout",
    "source",
    "stamp",
    "checkoutId",
    "revisionId",
    ...operations[action as keyof typeof operations],
  ]);
  const { checkout, source, stamp } = input;
  if (
    typeof checkout !== "string" ||
    !isAbsolute(checkout) ||
    typeof source !== "string"
  )
    throw Error();
  const manual = ["catalog", "handoff", "permissions", "lessons"].includes(
    action,
  );
  if (!isAbsolute(source) && !(source === "default" && !manual)) throw Error();
  const home = manual
    ? isolatedHome(source)
    : source === "default"
      ? defaultHome()
      : source;
  return { action, input, home, stamp, checkout };
}
