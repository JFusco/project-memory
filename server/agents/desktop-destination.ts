import { needsRecovery } from "./desktop-recovery.ts";
import { lessonDestination } from "./lesson-selection.ts";
import { destination } from "../projects/proposal-registry.ts";
import type { OfferedDraft } from "../lessons/desktop/preview.ts";
import type { desktopRequest } from "./desktop-panel.ts";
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
