import { fields } from "../privacy/filter.ts";
import { hash } from "../projects/proposal-routes.ts";
import { safeDesktopPath } from "../projects/desktop-sources.ts";
import { panelChoice } from "./lesson-panel.ts";
import type { Correction } from "../lessons/draft.ts";

export type DesktopPanel = {
  kind: "unassigned";
  project: string;
  checkout: string;
  folder: string;
  operation: string;
  symptom: string;
  problem: string;
  fix: string;
  check: string;
  canSave: boolean;
  canConfirm?: true;
  sameRevision: boolean | null;
  savePair?: string;
  correction?: Correction;
};

function escapeScalar(scalar: string) {
  return "\\u{" + scalar.codePointAt(0)!.toString(16).toUpperCase() + "}";
}

export function desktopPathDisplay(path: string) {
  // Grants already exclude controls. Keep the editor's emoji selector exception.
  const escaped = path
    .replace(
      /(?<=[\p{Emoji}--\p{ASCII}])\uFE0F|(?<=[#*0-9])\uFE0F(?=\u20E3)|([\p{Default_Ignorable_Code_Point}\u2800])/gv,
      (match: string, hidden?: string) =>
        hidden ? escapeScalar(hidden) : match,
    )
    .replace(/\p{White_Space}+$/u, (end) =>
      Array.from(end, escapeScalar).join(""),
    );
  return escaped.length <= 4096
    ? escaped
    : escaped.slice(0, 4095).toWellFormed() + "…";
}

export function desktopRequest(raw: unknown) {
  const open = (raw as Record<string, unknown>)?.action === "unassignedOpen";
  const {
    action,
    page,
    ref,
    checkout,
    source,
    checkoutId,
    revisionId,
    inspection,
  } = fields(raw, [
    "action",
    "page",
    "checkout",
    "source",
    "checkoutId",
    "revisionId",
    ...(open ? ["ref"] : ["inspection"]),
  ]);
  if (
    typeof page !== "number" ||
    !Number.isSafeInteger(page) ||
    page < 0 ||
    page >= 500
  )
    throw Error("Invalid page");
  if (open ? !hash(ref) : action !== "unassignedList")
    throw Error("Invalid review");
  if (inspection !== undefined && inspection !== "queue" && !hash(inspection))
    throw Error("Invalid inspection");
  const binding = open ? (ref as string) : undefined;
  if (
    checkout === undefined &&
    source === undefined &&
    checkoutId === undefined &&
    revisionId === undefined
  ) {
    if (inspection && inspection !== "queue") throw Error("Missing selection");
    return { page, ref: binding, inspection };
  }
  if (
    typeof checkout !== "string" ||
    !safeDesktopPath(checkout) ||
    (checkoutId !== undefined && !hash(checkoutId)) ||
    (revisionId !== undefined && !hash(revisionId))
  )
    throw Error("Invalid selection");
  // A checkout pinned by Activity is only a constraint. It cannot
  // substitute for a saved folder or authorize project inspection.
  if (open && source === undefined && (checkoutId || revisionId)) {
    return {
      page,
      ref: binding,
      inspection,
      comparison: { checkout, checkoutId, revisionId },
    };
  }
  if (typeof source !== "string" || !safeDesktopPath(source))
    throw Error("Invalid selection");
  return {
    page,
    ref: binding,
    inspection,
    selected: { checkout, source, checkoutId, revisionId },
  };
}

// The native Desktop editor never offers a claim, hint or sharing choice.
export function desktopDecision(raw: unknown) {
  if ((raw as { action?: unknown } | null)?.action === "confirm") {
    const message = fields(raw, ["action"]);
    if (!Object.hasOwn(message, "action")) throw Error("Invalid decision");
    return { action: "confirm" as const };
  }
  const choice = panelChoice(raw, "pending");
  if (!choice || choice.action === "dismiss") return choice;
  if (choice.action !== "save" || "claim" in choice)
    throw Error("Invalid decision");
  const { operation, symptom, problem, fix, check } = choice;
  return {
    action: "save" as const,
    edit: { operation, symptom, problem, fix, check },
  };
}
