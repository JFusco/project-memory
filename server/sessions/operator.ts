import type { Identity } from "../projects/identity.ts";
import { reviewReference } from "./comparison.ts";
import { localReview } from "./local-review.ts";
import type { choose } from "./choose.ts";
import { proposal, type Update } from "./proposal.ts";

type Note = ReturnType<typeof choose>["result"]["handoff"];
// Trusted local UI only. No chat, MCP request or hook supplies these callbacks.
export type Operator = {
  open: (root: string) => boolean;
  pick: (titles: readonly string[]) => number | "new" | null;
  propose: (label: string | null, note: Note, reference: string) => unknown;
  confirm: (label: string, proposed: Update) => boolean;
};

export function reviewTask(
  home: string,
  repo: Identity,
  user: Operator,
  clock = () => performance.now(),
) {
  if (user.open(repo.root) !== true) return;
  const { labels, select, close } = localReview(home, repo, clock);
  try {
    const index = user.pick([...labels]);
    if (index === null) return;
    const read = select(index);
    const { task, label } = read;
    const reference = reviewReference(
      repo,
      task,
      read.result.version,
      label,
      labels,
    );
    const draft = user.propose(label, read.result.handoff, reference);
    if (draft === null) return;
    const update = proposal(label, draft);
    if (user.confirm(update.label, update.note) !== true) return;
    return read.save(update, () => true).result;
  } finally {
    close();
  }
}
