import { randomUUID } from "node:crypto";
import { identity, type Identity } from "../projects/identity.ts";
import { access, type Store } from "../store/access.ts";
import { hasDiscoveryLayout } from "../store/discovery.ts";
import {
  connection,
  requireConnection,
  reserve,
  retire,
} from "./connection.ts";
import { choices } from "./choices.ts";
import { catalog } from "./catalog.ts";
import { choose } from "./choose.ts";
import { resumeFor } from "../handoffs/resume.ts";

// Call only after the local operator approves opening this checkout.
// Never hold a database transaction while the operator is deciding.
export function localReview(home: string, repo: Identity, clock: () => number) {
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
  const { view } = pending;
  const labels = view.choices.map((x) => x.title);
  let closed = false;
  function select(index: number | "new") {
    if (closed) throw Error();
    if (index !== "new" && (!Number.isInteger(index) || !view.choices[index]))
      throw Error("Invalid choice");
    const selected = index === "new" ? null : view.choices[index];
    const read = access(home, repo.project, (s) =>
      choose(s, current(), owner, pending, selected?.choice ?? view.start),
    );
    task = read.task;
    const label = selected?.title ?? null;
    function finish(active: () => boolean) {
      if (closed || !read.task || !read.result.handoff) throw Error();
      const id = read.task;
      access(home, repo.project, (s) => {
        if (!active()) throw Error();
        requireConnection(s, owner, id);
        const row = catalog(s, owner).find((x) => x.task === id);
        if (
          row?.title !== label ||
          row.version !== read.result.version ||
          JSON.stringify(resumeFor(s, current(), { ...owner, task: id })) !==
            JSON.stringify(read.result)
        )
          throw Error("Handoff changed");
        retire(s, owner, id);
      });
      closed = true;
    }
    return { ...read, label, finish };
  }
  function close() {
    if (closed) return;
    closed = true;
    access(home, repo.project, (s) => {
      if (
        s.db
          .prepare("SELECT 1 FROM sessions WHERE id=? AND active=1")
          .get(owner.id)
      )
        retire(s, owner, task);
    });
  }
  return { owner, labels, current, available, select, close };
}
