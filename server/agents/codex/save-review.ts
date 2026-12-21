import { isolatedHome } from "../../privacy/isolated.ts";
import type { Identity } from "../../projects/identity.ts";
import { comparison } from "../../sessions/comparison.ts";
import { localReview } from "../../sessions/local-review.ts";
import { proposal } from "../../sessions/proposal.ts";
import type { Panel } from "../ask/review.ts";
import { replacement } from "../ask/text.ts";
import type { saveProposal } from "./save-proposal.ts";

export type SaveReview = {
  repo: Identity;
  chat: string;
  number: string;
  signal: AbortSignal;
  active: () => boolean;
  fresh: () => boolean;
};

export async function reviewSave(
  home: string,
  show: (panel: Panel, signal: AbortSignal) => Promise<number | null>,
  clock: () => number,
  { repo, chat, number, signal, active, fresh }: SaveReview,
  input: ReturnType<typeof saveProposal>,
) {
  async function ask(panel: Panel) {
    if (!active()) return null;
    const answer = await show(
      { ...panel, title: panel.title + " · " + number },
      signal,
    );
    return active() ? answer : null;
  }
  if (
    (await ask({
      title: "Review a save",
      message:
        "Check the checkout and match this number with your request in Codex Desktop. Cancel if either differs.",
      text: repo.root,
      action: "Show tasks",
    })) !== 0
  )
    return;

  const session = localReview(isolatedHome(home), repo, clock);
  signal.addEventListener(
    "abort",
    () => {
      try {
        session.close();
      } catch {
        /* A lost store cannot accept a save. */
      }
    },
    { once: true },
  );
  const labels = session.labels;
  const keys = labels.map((label) => label.normalize("NFKC").toLowerCase());
  if (new Set(keys).size !== labels.length) return;
  const index = await ask({
    title: "Choose a task",
    message: input.comparison
      ? "Choose the task you reviewed. A different choice cancels this save."
      : "Choose Start new to create a separate task.",
    items: ["Start new", ...labels.map((label) => "Update · " + label)],
    action: "Review",
  });
  if (
    index === null ||
    !Number.isInteger(index) ||
    index < 0 ||
    index > labels.length
  )
    return;
  if ((index === 0) !== (input.comparison === undefined)) return;
  const selection = session.select(index === 0 ? "new" : index - 1);
  const { task, label, result } = selection;
  if (
    task &&
    (!label ||
      comparison(repo, task, result.version, label, chat) !== input.comparison)
  )
    return;

  const update = proposal(label, input.draft);
  if (!task && !selection.canCreate(update.label)) return;
  if (
    (await ask({
      title: task ? "Save this replacement?" : "Create this task?",
      ...replacement(label, result.handoff, update),
    })) !== 0
  )
    return;

  return () => {
    const saved = selection.save(update, active, fresh);
    return {
      status: saved.result.saved ? "saved" : "unchanged",
      comparison: comparison(
        repo,
        saved.task,
        saved.result.version,
        update.label,
        chat,
      ),
    };
  };
}
