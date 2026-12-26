import { inboxTotals } from "../lessons/inbox/totals.ts";
import { fields } from "../privacy/filter.ts";
import { read } from "../store/read.ts";
import { lessonDestination } from "./lesson-selection.ts";

const hash = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{64}$/.test(value);

// Called only on the authenticated Mac channel. A pin describes a live
// selection. Only the native confirmation may persist one. A later count
// must present the entire pin, never just a remembered location.
export function countOnMac(raw: unknown) {
  try {
    const pinning =
      (raw as Record<string, unknown>)?.action === "pinLessonCounts";
    const {
      action,
      checkout,
      source,
      checkoutId,
      revisionId,
      storeId,
      destinationId,
    } = fields(raw, [
      "action",
      "checkout",
      "source",
      "checkoutId",
      ...(pinning ? ["revisionId"] : ["storeId", "destinationId"]),
    ]);
    if (
      typeof checkout !== "string" ||
      typeof source !== "string" ||
      (pinning
        ? (checkoutId !== undefined && !hash(checkoutId)) ||
          (revisionId !== undefined && !hash(revisionId))
        : action !== "countLessons" ||
          !hash(checkoutId) ||
          !hash(storeId) ||
          !hash(destinationId))
    )
      throw Error();

    const target = lessonDestination(
      { checkout, source },
      {
        checkoutId: hash(checkoutId) ? checkoutId : undefined,
        revisionId: hash(revisionId) ? revisionId : undefined,
      },
    );
    // Reject a replacement file before opening it. A commit may advance
    // without changing the checkout or renewing learning consent.
    if (!pinning && target.storeId !== storeId) throw Error();
    return read(target.home, target.repo.project, (s) => {
      const current = target.confirm(s);
      if (!pinning && current.destinationId !== destinationId) throw Error();
      const result = pinning
        ? {
            checkoutId: target.checkoutId,
            storeId: target.storeId,
            destinationId: current.destinationId,
          }
        : {
            totals: inboxTotals(s, current.scope, target.repo.revision),
            revisionId: target.revisionId,
          };
      if (target.confirm(s).destinationId !== current.destinationId)
        throw Error();
      return result;
    });
  } catch {
    return { state: "unavailable" };
  }
}
