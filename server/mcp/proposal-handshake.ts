import { record } from "./proposal-frame.ts";

export function version(v: unknown): v is string {
  return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
}
export function client(v: unknown) {
  return (
    record(v) && typeof v.name === "string" && typeof v.version === "string"
  );
}
export function capabilities(v: unknown) {
  if (!record(v) || !Object.values(v).every(record)) return false;
  if (
    record(v.roots) &&
    "listChanged" in v.roots &&
    typeof v.roots.listChanged !== "boolean"
  )
    return false;
  for (const key of ["experimental", "extensions", "sampling", "elicitation"]) {
    const option = v[key];
    if (record(option) && !Object.values(option).every(record)) return false;
  }
  return true;
}
