import { randomUUID } from "node:crypto";
import { digest, identity, type Identity } from "../projects/identity.ts";
import { access, type Store } from "../store/access.ts";
import { hasDiscoveryLayout, initializeDiscovery } from "../store/discovery.ts";
import {
  connection,
  requireConnection,
  reserve,
  retire,
} from "./connection.ts";
import { choices } from "./choices.ts";
import { catalog } from "./catalog.ts";
import { choose } from "./choose.ts";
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
  const owner = connection({
    project: repo.project,
    tree: repo.tree,
    root: repo.root,
    agent: "manual",
    native: randomUUID(),
    provider: "local",
  });
  function current() {
    const here = identity(repo.root);
    if (
      here.tree !== repo.tree ||
      here.project !== repo.project ||
      here.root !== repo.root ||
      here.revision !== repo.revision
    )
      throw Error("Checkout changed");
    return here;
  }
  function available(s: Store) {
    requireConnection(s, owner);
    return hasDiscoveryLayout(s.db) ? catalog(s, owner) : [];
  }
  const pending = access(home, repo.project, (s) => {
    current();
    reserve(s, owner);
    return choices(s, owner, available, clock);
  });
  let task: string | null = null;
  let closed = false;
  try {
    const { view } = pending;
    const labels = view.choices.map((x) => x.title);
    const index = user.pick([...labels]);
    if (index === null) return;
    if (index !== "new" && (!Number.isInteger(index) || !view.choices[index]))
      throw Error("Invalid choice");
    const selected = index === "new" ? null : view.choices[index];
    const read = access(home, repo.project, (s) =>
      choose(s, current(), owner, pending, selected?.choice ?? view.start),
    );
    task = read.task;
    const label = selected?.title ?? null;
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
    if (!closed)
      access(home, repo.project, (s) => {
        if (
          s.db
            .prepare("SELECT 1 FROM sessions WHERE id=? AND active=1")
            .get(owner.id)
        )
          retire(s, owner, task);
      });
  }
}
