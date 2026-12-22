import { realpathSync } from "node:fs";
import { isAbsolute } from "node:path";
import { fields } from "../privacy/filter.ts";
import { isolatedHome } from "../privacy/isolated.ts";
import { defaultHome } from "../privacy/storage.ts";

const operations = {
  lessonChangesV1: ["since"],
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
  const changes = action === "lessonChangesV1";
  const validated = fields(data, [
    "action",
    "checkout",
    "source",
    ...(changes ? [] : ["stamp", "checkoutId", "revisionId"]),
    ...operations[action as keyof typeof operations],
  ]);
  const input: Record<string, unknown> = changes
    ? { __proto__: null, ...validated }
    : validated;
  if (
    changes &&
    (!Object.hasOwn(input, "action") ||
      !Object.hasOwn(input, "checkout") ||
      !Object.hasOwn(input, "source") ||
      (Object.hasOwn(input, "since") && input.since === undefined))
  )
    throw Error();
  const { checkout, source, stamp } = input;
  if (
    typeof checkout !== "string" ||
    !isAbsolute(checkout) ||
    typeof source !== "string"
  )
    throw Error();
  const manual =
    changes ||
    ["catalog", "handoff", "permissions", "lessons"].includes(action);
  if (!isAbsolute(source) && !(source === "default" && !manual)) throw Error();
  const home = manual
    ? isolatedHome(source)
    : source === "default"
      ? defaultHome()
      : source;
  if (changes && (source !== home || checkout !== realpathSync(checkout)))
    throw Error();
  return { action, input, home, stamp, checkout };
}
