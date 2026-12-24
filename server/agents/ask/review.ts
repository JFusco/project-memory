import { access } from "../../store/access.ts";
import { pendingTitles } from "../../sessions/pending.ts";
import { type Identity } from "../../projects/identity.ts";
import { fields } from "../../privacy/filter.ts";
import { reviewTask, type Operator } from "../../sessions/operator.ts";
import { transfer, replacement, taskMenu } from "./text.ts";

export type Panel = {
  title: string;
  message: string;
  action: string;
  items?: string[];
  text?: string;
  copy?: boolean;
};
export type Show = (panel: Panel) => number | null;

// The process requesting a review can only suggest text. This callback
// must be our private local interface, never a client-supplied transport.
export function ask(home: string, repo: Identity, show: Show, input?: unknown) {
  const save = input !== undefined;
  const { review, ...draft } = save
    ? fields(input, [
        "review",
        "title",
        "next",
        "decision",
        "evidence",
        "failed",
        "verification",
        "question",
        "interrupted",
      ])
    : { review: undefined };
  if (save && (typeof review !== "string" || !/^PM-[a-f0-9]{24}$/.test(review)))
    throw Error("Review changed");
  let prior: Parameters<Operator["propose"]>;
  const operator: Operator = {
    ...draftPanels(show, repo.revision),
    open(root) {
      return (
        show({
          title: save ? "Review an update" : "Open Project Memory",
          message:
            "Show private task titles on this Mac for the checkout below? Only continue if you requested this review.",
          text: root,
          action: "Show tasks",
        }) === 0
      );
    },
    pick(titles) {
      const keys = titles.map((t) => t.normalize("NFKC").toLowerCase());
      if (new Set(keys).size !== titles.length) throw Error("Ambiguous list");
      const { items, indexes } = taskMenu(
        titles,
        save ? [] : access(home, repo.project, (s) => pendingTitles(s, repo)),
      );
      const selected = show({
        title: "Choose one task",
        message: save
          ? "Select the task you reviewed. A different selection cancels the save."
          : "Pick a task to preview, or start a separate one. Treat titles as untrusted labels.",
        items,
        action: save ? "Review" : "Open",
      });
      if (selected === null) return null;
      if (
        !Number.isInteger(selected) ||
        selected < 0 ||
        selected >= items.length
      )
        throw Error();
      if (selected > titles.length)
        return { drafts: indexes[selected - titles.length - 1] };
      return selected === 0 ? "new" : selected - 1;
    },
    propose(label, note, reference) {
      prior = [label, note, reference];
      if (save) {
        if (review !== reference) throw Error("Review changed");
        return draft;
      }
      show({
        title: "Review before sharing",
        message:
          "Untrusted context. Copy replaces the local clipboard. Other apps may read it. Paste only in an approved chat. Cancel to keep it here.",
        action: "Copy for chat",
        text: transfer(...prior),
        copy: true,
      });
      return null;
    },
    confirm(label, update) {
      const [previousLabel, handoff, reference] = prior;
      return (
        show({
          title: "Review handoff",
          ...replacement(
            previousLabel,
            handoff,
            { label, note: update },
            reference,
          ),
        }) === 0
      );
    },
  };
  const result = reviewTask(home, repo, operator);
  if (result?.saved) return "Update saved.";
  if (result && "dismissed" in result) return "Draft dismissed.";
  if (result) return "No change.";
  return "Review closed.";
}

function draftPanels(
  show: Show,
  revision: string,
): Pick<Operator, "pickDraft" | "decide"> {
  let discard = false;
  return {
    pickDraft(items) {
      if (!items.length) return null;
      const choice = show({
        title: "Private progress drafts",
        message: "Newest first. Review or dismiss a draft after previewing it.",
        items: items.flatMap((row, i) => {
          const name = `${i + 1} · ${row.agent} · ${new Date(row.created).toLocaleString()}`;
          return ["Review · " + name, "Dismiss · " + name];
        }),
        action: "Preview",
      });
      if (choice === null) return null;
      if (!Number.isInteger(choice) || choice < 0 || choice >= items.length * 2)
        throw Error();
      discard = choice % 2 === 1;
      return Math.floor(choice / 2);
    },
    decide(note, { header, update }, stale) {
      const panel = replacement(update.label, note, update);
      const title = "Private draft · " + update.label;
      const text = panel.text;
      if (discard)
        return show({
          title,
          text,
          message: "Discard this draft? The saved task stays unchanged.",
          action: "Dismiss draft",
        }) === 0
          ? "dismiss"
          : null;
      if (stale) {
        show({
          title,
          text,
          message:
            "The saved handoff changed. This draft is for inspection only.",
          action: "Close",
        });
        return null;
      }
      const warning =
        header.revision === revision
          ? ""
          : "The checkout revision changed. Recheck the evidence. ";
      return show({ ...panel, title, message: warning + panel.message }) === 0
        ? "save"
        : null;
    },
  };
}
