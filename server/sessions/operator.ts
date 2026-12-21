import { randomUUID } from "node:crypto";
import { digest, type Identity } from "../projects/identity.ts";
import { access } from "../store/access.ts";
import { initializeDiscovery } from "../store/discovery.ts";
import { requireConnection, retire } from "./connection.ts";
import { localReview } from "./local-review.ts";
import type { choose } from "./choose.ts";
import { autosave } from "./autosave.ts";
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
  const { owner, labels, current, available, select, close } = localReview(
    home,
    repo,
    clock,
  );
  let closed = false;
  try {
    const index = user.pick([...labels]);
    if (index === null) return;
    const read = select(index);
    const { task, label } = read;
    // A public comparison hint for a later proposal. Never a credential,
    // destination selector, or substitute for local choice and confirmation.
    const reference =
      "PM-" +
      digest(
        JSON.stringify([
          repo.project,
          repo.tree,
          repo.root,
          repo.revision,
          task,
          read.result.version,
          task === null ? labels : label,
        ]),
      ).slice(0, 24);
    const draft = user.propose(label, read.result.handoff, reference);
    if (draft === null) return;
    const update = proposal(label, draft);
    if (user.confirm(update.label, update.note) !== true) return;
    const receipt = randomUUID();
    const result = access(home, repo.project, (s) => {
      requireConnection(s, owner, task);
      const here = current();
      if (task === null) {
        const latest = available(s).map((row) => row.title);
        if (
          latest.length >= 20 ||
          JSON.stringify(latest) !== JSON.stringify(labels) ||
          latest.some(
            (name) =>
              name.normalize("NFKC").toLowerCase() ===
              update.label.normalize("NFKC").toLowerCase(),
          )
        )
          throw Error("Review a fresh list or use a distinct title");
        initializeDiscovery(s.db);
      }
      const saved = autosave(
        s,
        here,
        owner,
        { task, version: read.result.version, receipt },
        {
          ...update.note,
          receipt,
          ...(task === null ? { title: update.label } : {}),
        },
      );
      retire(s, owner, saved.task);
      return saved.result;
    });
    closed = true;
    return result;
  } finally {
    if (!closed) close();
  }
}
