import { checkoutIdentity } from "../projects/checkout.ts";
import {
  desktopSavePair,
  inspectDesktop,
  needsRecovery,
} from "./desktop-recovery.ts";
import { lessonDestination } from "./lesson-selection.ts";
import { destination } from "../projects/proposal-registry.ts";
import type { OfferedDraft } from "../lessons/desktop/preview.ts";
import {
  desktopPathDisplay,
  type DesktopPanel,
  type desktopRequest,
} from "./desktop-panel.ts";
import { read } from "../store/read.ts";

// Display the originating grant even if saving is impossible. Never touch an
// unrelated selected project to decide whether a Desktop draft can be saved.
export function reviewDestination(
  directory: string,
  offer: OfferedDraft,
  selected: ReturnType<typeof desktopRequest>["selected"],
  now: number,
) {
  const { root, home, checkoutId, physical, project, tree, epoch } =
    offer.grant;
  if (
    !selected ||
    selected.checkout !== root ||
    selected.source !== home ||
    (selected.checkoutId !== undefined && selected.checkoutId !== checkoutId)
  )
    return;
  try {
    const target = lessonDestination(selected, {
      checkoutId,
      revisionId: selected.revisionId,
    });
    if (target.repo.project !== project || target.repo.tree !== tree) return;
    const origin = destination(directory, home, project);
    if (origin.physical !== physical) return;
    const { scope, destinationId } = read(home, project, target.confirm, now);
    if (scope.epoch !== epoch) return;
    origin.verify();
    target.expected();
    return { scope, destinationId, target };
  } catch (error) {
    if (needsRecovery(error)) throw error;
    return;
  }
}

// A display string is never a path authority. Only offer a deliberate
// switch when both paths are exact and no matching selection failed.
export function desktopOffer(
  directory: string,
  entry: OfferedDraft,
  location: string,
  selected: ReturnType<typeof desktopRequest>["selected"],
  fresh: () => number,
  phase: "opening" | "confirmation",
  comparison?: ReturnType<typeof desktopRequest>["comparison"],
) {
  const { grant, draft, project } = entry;
  const checkout = desktopPathDisplay(grant.root);
  const folder = desktopPathDisplay(grant.home);
  const exact = checkout === grant.root && folder === grant.home;
  // Recovery requires the original native selection. Confirmation can
  // inspect the grant, but must never initiate recovery on its behalf.
  const resolve = () => reviewDestination(directory, entry, selected, fresh());
  const destination = !exact
    ? undefined
    : phase === "opening"
      ? inspectDesktop(directory, selected, resolve)
      : resolve();
  const revision = destination?.target.repo.revision;
  const { operation, symptom, problem, fix, check } = draft;
  const item: DesktopPanel = {
    kind: "unassigned",
    project,
    checkout,
    folder,
    operation,
    symptom,
    problem,
    fix,
    check,
    canSave: !!destination,
    sameRevision: revision ? revision === entry.revision : null,
  };
  if (destination) {
    item.savePair = desktopSavePair(location, grant.checkoutId, grant.physical);
  } else if (exact && (!selected || selected.checkout !== checkout)) {
    if (comparison?.checkout !== checkout || matchingPins(entry, comparison))
      item.canConfirm = true;
  }
  return { item, destination };
}

function matchingPins(
  { grant }: OfferedDraft,
  pin: NonNullable<ReturnType<typeof desktopRequest>["comparison"]>,
) {
  try {
    const current = checkoutIdentity(grant.root);
    return (
      current.checkoutId === grant.checkoutId &&
      (!pin.checkoutId || pin.checkoutId === current.checkoutId) &&
      (!pin.revisionId || pin.revisionId === current.revisionId)
    );
  } catch {
    return false;
  }
}
