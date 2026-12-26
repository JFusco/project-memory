import { inspectDesktopPage, needsRecovery } from "./desktop-recovery.ts";
import { reviewDraft } from "../lessons/draft.ts";
import { revalidate } from "../lessons/desktop/preview.ts";
import { retireDraft } from "../lessons/desktop/retire.ts";
import { submissionCard } from "../lessons/inbox/submission-card.ts";
import { reviewedWording } from "../lessons/inbox/confirm.ts";
import { queueExists, withQueue } from "../store/desktop-queue.ts";
import { physicalFiles } from "../store/file.ts";
import { queueTime } from "../retention/desktop.ts";
import { storage } from "../privacy/storage.ts";
import { saveUnassigned } from "./unassigned-save.ts";
import { desktopOffer, reviewDestination } from "./desktop-destination.ts";
import {
  desktopRequest,
  desktopDecision,
  type DesktopPanel,
} from "./desktop-panel.ts";

type Host = {
  installation: () => string;
  present: (item: DesktopPanel) => unknown;
  live: () => boolean;
  accept: () => boolean;
};

// Called only by the authenticated private worker. No selection, list or
// editor result from this channel is a dashboard projection.
export async function desktopReview(
  raw: unknown,
  host: Host,
  clock: () => number = Date.now,
) {
  let committing = false;
  try {
    const request = desktopRequest(raw);
    const { ref, comparison } = request;
    let { selected } = request;
    const directory = host.installation();
    if (!host.live()) return { state: "cancelled" };
    if (storage(directory) !== directory) throw Error();
    if (!queueExists(directory)) {
      if (ref) return { state: "stale" };
      return {
        state: "list" as const,
        setup: "not-configured" as const,
        items: [],
        more: false,
        withheld: 0,
        capacity: "available",
      };
    }
    const installationIdentity = physicalFiles(directory);
    let last = 0;
    const fresh = () => {
      const now = queueTime(clock);
      if (now < last) throw Error("Clock moved backward");
      last = now;
      return now;
    };
    const { entry, value, location } = inspectDesktopPage(
      directory,
      request,
      fresh,
    );
    if (!ref) return value;
    if (!entry) return { state: "stale" };
    const { grant, draft } = entry;
    let { item, destination } = desktopOffer(
      directory,
      entry,
      location,
      selected,
      fresh,
      "opening",
      comparison,
    );
    const beforeCommit = () => {
      committing = true;
    };
    for (let attempt = 0; attempt < 16; attempt++) {
      if (destination) {
        const current = reviewDestination(directory, entry, selected, fresh());
        if (
          current?.destinationId !== destination.destinationId ||
          current.target.revisionId !== destination.target.revisionId
        )
          throw Error("Stale");
      }
      withQueue(directory, {}, (q) => revalidate(q, entry, fresh()));
      if (!host.live()) return { state: "cancelled" };
      const choice = desktopDecision(await host.present(item));
      if (!choice || !host.live()) return { state: "cancelled" };
      if (choice.action === "confirm") {
        if (!item.canConfirm || destination) return { state: "stale" };
        withQueue(directory, {}, (q) => revalidate(q, entry, fresh()));
        if (!host.live()) return { state: "cancelled" };
        // Only this draft's original grant can be confirmed. A fresh
        // presentation and a separate human decision are still required.
        selected = {
          checkout: grant.root,
          source: grant.home,
          checkoutId: grant.checkoutId,
          revisionId:
            comparison?.checkout === grant.root
              ? comparison.revisionId
              : undefined,
        };
        ({ item, destination } = desktopOffer(
          directory,
          entry,
          location,
          selected,
          fresh,
          "confirmation",
        ));
        if (!destination) return { state: "stale" };
        continue;
      }
      if (choice.action === "dismiss") {
        withQueue(directory, { beforeCommit }, (q) => {
          revalidate(q, entry, fresh());
          if (!host.live() || !host.accept()) throw Error("Cancelled");
          retireDraft(q, entry, "dismissed", fresh);
        });
        return { state: "dismissed" };
      }
      const revision = destination?.target.repo.revision;
      if (!destination || !revision) return { state: "stale" };
      const { edit } = choice;
      const { tree, epoch } = grant;
      const context = { project: grant.project, tree, epoch, revision };
      const edited = { version: 1, ...edit };
      const result = reviewDraft(context, edited);
      if (!result || !edit.operation || !edit.symptom)
        return { state: "invalid-edit" };
      if (typeof result === "string") {
        item = {
          ...item,
          ...edit,
          operation: edit.operation,
          symptom: edit.symptom,
          correction: result,
        };
        continue;
      }
      if (!reviewedWording(context, edited) || !submissionCard(context, edit))
        return { state: "invalid-edit" };
      saveUnassigned({
        ...destination,
        directory,
        installationIdentity,
        original: draft,
        edited,
        fresh,
        host,
        committing: beforeCommit,
        queued: entry,
      });
      return { state: "saved" };
    }
    return { state: "invalid-edit" };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (committing && message !== "Commit rolled back")
      return { state: "uncertain" };
    if (needsRecovery(error)) return { state: "recovery" };
    if (message === "Clock moved backward") return { state: "clock" };
    if (message === "Already present") return { state: "duplicate" };
    if (message === "Cancelled") return { state: "cancelled" };
    if (message === "Stale" || message === "Checkout changed")
      return { state: "stale" };
    return { state: "unavailable" };
  }
}
