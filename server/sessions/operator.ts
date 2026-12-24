import type { Header, Pending } from "./pending.ts";
import type { Identity } from "../projects/identity.ts";
import { reviewReference } from "./comparison.ts";
import { localReview } from "./local-review.ts";
import type { choose } from "./choose.ts";
import { proposal, type Update } from "./proposal.ts";

type Note = ReturnType<typeof choose>["result"]["handoff"];
// Trusted local UI only. No chat, MCP request or hook supplies these callbacks.
export type Operator = {
  open: (root: string) => boolean;
  pick: (
    titles: readonly string[],
  ) => number | "new" | { drafts: number } | null;
  pickDraft?: (items: readonly Header[]) => number | null;
  decide?: (
    note: Note,
    draft: Pending,
    stale: boolean,
  ) => "save" | "dismiss" | null;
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
    const read = select(typeof index === "object" ? index.drafts : index);
    if (typeof index === "object") {
      if (!user.pickDraft || !user.decide)
        throw Error("Draft review unavailable");
      const headers = read.pending.headers();
      const choice = user.pickDraft(headers);
      if (choice === null) return;
      if (!Number.isInteger(choice) || !headers[choice]) throw Error();
      const draft = read.pending.read(headers[choice]);
      const stale = draft.header.version !== read.result.version;
      const decision = user.decide(read.result.handoff, draft, stale);
      if (decision === "dismiss") {
        read.pending.dismiss(draft);
        return { saved: false, dismissed: true };
      }
      if (decision === "save" && !stale)
        return read.save(draft.update, () => true, undefined, draft.header)
          .result;
      return;
    }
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
