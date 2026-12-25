import {
  measurementBinding,
  type Installation,
} from "../lessons/inbox/measurement.ts";
import { reviewTargets } from "../lessons/inbox/review.ts";
import { digest } from "../projects/identity.ts";
import type { Store } from "../store/access.ts";
import { hasInbox } from "../store/inbox.ts";
import { readRoster } from "../store/proposal-roster.ts";
import { read } from "../store/read.ts";
import type { lessonSelection } from "./lesson-selection.ts";

export function lessonInspection(
  selection: ReturnType<typeof lessonSelection>,
  now: () => number,
  installation?: () => string,
) {
  const { confirm, ref, kind, page, repo, checkoutId, revisionId, home } =
    selection;
  const opening = kind === "saved" && !!ref;
  function projectPage(s: Store, approvals?: Installation) {
    const { scope, anchor } = confirm(s);
    if (!hasInbox(s.db)) throw Error("Not initialized");
    const current = { ...s, now: now() };
    const view = reviewTargets(current, scope, repo.revision, kind, page, !ref);
    if (!view) throw Error("Review unavailable");
    const { targets, withheld, full, more } = view;
    const target = opening
      ? targets.find((t) => t.item.ref === ref)
      : undefined;
    if (opening && !target) throw Error("Stale");
    const proof = target
      ? measurementBinding(
          current,
          scope,
          target.token,
          checkoutId,
          repo.revision,
          approvals,
        )
      : undefined;
    confirm(s);
    return {
      proof,
      reportReceipt: target?.receipt,
      epoch: scope.epoch,
      value: {
        items: targets.map((t) => t.item),
        withheld,
        full,
        more,
        ...(view.totals && { totals: view.totals }),
      },
      binding: anchor,
      checkoutId,
      revisionId,
      stamp: digest(JSON.stringify([revisionId, home])),
      treeLabel: repo.tree.slice(0, 12),
    };
  }
  // Keep installation-before-project lock order. No transaction spans the
  // comparison. A missing, busy or invalid roster cannot hide a saved card.
  function inspect() {
    if (opening && installation) {
      let projecting = false;
      try {
        const directory = installation();
        return readRoster(directory, (body) => {
          projecting = true;
          const result = read(home, repo.project, (s) =>
            projectPage(s, { directory, body }),
          );
          projecting = false;
          return result;
        });
      } catch (error) {
        if (projecting) throw error;
      }
    }
    return read(home, repo.project, (s) => projectPage(s));
  }
  return { projectPage, inspect };
}
