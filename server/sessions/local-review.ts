import { pendingReview, consume, type Header } from "./pending.ts";
import { progressWriter } from "./progress.ts";
import { randomUUID } from "node:crypto";
import { identity, type Identity } from "../projects/identity.ts";
import { access, type Store } from "../store/access.ts";
import { autosave } from "./autosave.ts";
import type { proposal } from "./proposal.ts";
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
    const { read, before } = access(home, repo.project, (s) => {
      const read = choose(
        s,
        current(),
        owner,
        pending,
        selected?.choice ?? view.start,
      );
      const before = read.task === null ? available(s) : undefined;
      return { read, before };
    });
    task = read.task;
    const label = selected?.title ?? null;
    function verify(s: Store) {
      const id = read.task;
      if (!id || !read.result.handoff) throw Error();
      requireConnection(s, owner, id);
      const row = catalog(s, owner).find((x) => x.task === id);
      if (
        row?.title !== label ||
        row.version !== read.result.version ||
        JSON.stringify(resumeFor(s, current(), { ...owner, task: id })) !==
          JSON.stringify(read.result)
      )
        throw Error("Handoff conflict");
      return id;
    }
    function finish(active: () => boolean) {
      if (closed) throw Error();
      access(home, repo.project, (s) => {
        if (!active()) throw Error();
        retire(s, owner, verify(s));
      });
      closed = true;
    }
    function canCreate(name: string, rows = before) {
      return (
        rows !== undefined &&
        rows.length < 20 &&
        !rows.some(
          (row) =>
            row.title.normalize("NFKC").toLowerCase() ===
            name.normalize("NFKC").toLowerCase(),
        )
      );
    }
    // Both local interfaces commit the exact filtered replacement they showed.
    function save(
      update: ReturnType<typeof proposal>,
      active: () => boolean,
      fresh = active,
      header?: Header,
    ) {
      if (closed || (label !== null && update.label !== label)) throw Error();
      const saved = access(home, repo.project, (s) => {
        if (!active()) throw Error();
        const here = current();
        if (read.task === null) {
          const latest = available(s);
          if (
            JSON.stringify(latest) !== JSON.stringify(before) ||
            !canCreate(update.label, latest)
          )
            throw Error("Review a fresh list or use a distinct title");
          initializeDiscovery(s.db);
        } else verify(s);
        if (header) {
          if (!read.task || !label || header.version !== read.result.version)
            throw Error("Draft is stale");
          consume(s, here, read.task, label, { header, update });
        }
        const receipt = randomUUID();
        const saved = autosave(
          s,
          here,
          owner,
          { task: read.task, version: read.result.version, receipt },
          {
            ...update.note,
            receipt,
            ...(read.task === null ? { title: update.label } : {}),
          },
          "reviewed",
        );
        retire(s, owner, saved.task);
        if (!active()) throw Error();
        current();
        if (!fresh()) throw Error();
        return saved;
      });
      closed = true;
      return saved;
    }
    return {
      ...read,
      label,
      finish,
      save,
      canCreate,
      progress: (active: () => boolean) =>
        progressWriter(home, owner, verify, read.result.version, active),
      pending: pendingReview(home, repo, verify, label),
    };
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
  return { labels, select, close };
}
