import { cutoff } from "../retention/expire.ts";
import { clean } from "../privacy/filter.ts";

export const eligible = "s.id NOT GLOB 'live-*'";

// All dashboard record projections use aliases r and s. Only the clock,
// never request text, contributes the numeric constant.
export function visible(now: number) {
  const before = cutoff(now);
  if (!Number.isSafeInteger(before)) throw Error();
  return (
    eligible +
    " AND NOT (r.kind IN ('prompt','tool','stop') AND r.created <= " +
    before +
    ")"
  );
}

export function searchTerms(query: unknown) {
  const terms = clean(query, 120).match(/[\p{L}\p{N}]+/gu);
  if (!terms?.length) throw Error("Enter search terms");
  return terms.map((word) => '"' + word + '"').join(" AND ");
}
