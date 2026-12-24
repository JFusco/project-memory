import { join } from "node:path";
import { isolatedHome } from "../privacy/isolated.ts";
import { checkoutIdentity } from "../projects/checkout.ts";
import { digest } from "../projects/identity.ts";
import { destination } from "../projects/proposal-registry.ts";
import { desktopPage } from "../lessons/desktop/preview.ts";
import { withQueue } from "../store/desktop-queue.ts";
import { hasInbox } from "../store/inbox.ts";
import { physicalFiles } from "../store/proposal-roster.ts";
import { read } from "../store/read.ts";
import { recoverLessonPair } from "../store/lesson-transaction.ts";
import type { desktopRequest } from "./desktop-panel.ts";
import { lessonDestination } from "./lesson-selection.ts";

export function desktopSavePair(
  location: string,
  checkoutId: string,
  physical: string,
) {
  return digest(JSON.stringify([location, checkoutId, physical]));
}

export function inspectDesktopPage(
  directory: string,
  { selected, page, ref, inspection }: ReturnType<typeof desktopRequest>,
  fresh: () => number,
) {
  const queuePage = () =>
    withQueue(directory, {}, (q) => ({
      ...desktopPage(q, page, fresh(), ref),
      location: q.location,
      verify: q.verify,
    }));
  if (inspection === "queue") {
    const result = queuePage();
    return { ...result, value: { ...result.value, inspected: true } };
  }
  try {
    return inspectDesktop(directory, selected, () => {
      if (!selected) return queuePage();
      if (!inspection) {
        // The project can need recovery even when the queue opens on its own.
        try {
          lessonDestination(selected, selected);
        } catch (error) {
          if (needsRecovery(error)) throw error;
        }
        return queuePage();
      }
      const target = lessonDestination(selected, selected);
      const {
        home,
        checkoutId,
        repo: { project, tree, root },
      } = target;
      const origin = destination(directory, home, project);
      read(home, project, ({ db }) => {
        if (hasInbox(db))
          db.prepare(
            "SELECT 1 FROM lesson_saved WHERE tree=? AND root=? LIMIT 1",
          ).get(tree, root);
      });
      const result = queuePage();
      origin.verify();
      target.expected();
      if (
        inspection !==
        desktopSavePair(result.location, checkoutId, origin.physical)
      )
        return result;
      result.verify();
      return { ...result, value: { ...result.value, inspected: true } };
    });
  } catch (error) {
    if (!inspection) throw error;
    // Keep queue-only review available if the original project cannot be read.
    return queuePage();
  }
}

export function needsRecovery(error: unknown) {
  return (
    (error instanceof Error && error.message === "Recovery needed") ||
    (error as { errcode?: number } | null)?.errcode === 776
  );
}

// A queue may need its original project before SQLite can roll back a hot
// two-file transaction. Only the current native selection can supply that
// path. Retry the initial inspection once. Never retry a human decision.
export function inspectDesktop<T>(
  directory: string,
  selected: ReturnType<typeof desktopRequest>["selected"],
  inspect: () => T,
) {
  try {
    return inspect();
  } catch (error) {
    if (!selected || !needsRecovery(error)) throw error;
  }
  try {
    const { source, checkout, checkoutId, revisionId } = selected;
    if (
      source === directory ||
      directory.startsWith(source + "/") ||
      source.startsWith(directory + "/") ||
      isolatedHome(source) !== source
    )
      throw Error();
    const pinned = checkoutIdentity(checkout);
    const { project, root } = pinned.repo;
    if (
      root !== checkout ||
      (checkoutId && checkoutId !== pinned.checkoutId) ||
      (revisionId && revisionId !== pinned.revisionId)
    )
      throw Error();
    const identity = () =>
      physicalFiles(directory, source, join(source, project + ".sqlite"));
    const current = identity();
    recoverLessonPair(
      source,
      project,
      () => {
        if (
          isolatedHome(source) !== source ||
          identity() !== current ||
          checkoutIdentity(checkout).revisionId !== pinned.revisionId
        )
          throw Error();
      },
      directory,
    );
  } catch {
    throw Error("Recovery needed");
  }
  return inspect();
}
