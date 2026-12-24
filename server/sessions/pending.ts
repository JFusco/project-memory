import { isDeepStrictEqual } from "node:util";
import { access, type Store } from "../store/access.ts";
import { hasDrafts } from "../store/drafts.ts";
import type { Identity } from "../projects/identity.ts";
import { proposal } from "./proposal.ts";

export type Header = {
  id: string;
  version: number;
  revision: string;
  created: number;
  agent: string;
};

export function pendingTitles({ db }: Store, repo: Identity) {
  if (!hasDrafts(db)) return [];
  return db
    .prepare(
      `SELECT t.title,count(*) AS total FROM handoff_drafts d
    JOIN handoff_titles t USING(tree,task)
    WHERE d.tree=? AND d.root=? GROUP BY d.task`,
    )
    .all(repo.tree, repo.root) as { title: string; total: number }[];
}

export function drafts({ db }: Store, repo: Identity, task: string) {
  if (!hasDrafts(db)) return [];
  return db
    .prepare(
      `SELECT id,version,revision,created,agent FROM handoff_drafts
    WHERE tree=? AND root=? AND task=? ORDER BY created DESC,rowid DESC`,
    )
    .all(repo.tree, repo.root, task) as Header[];
}

export function inspect(
  s: Store,
  repo: Identity,
  task: string,
  label: string,
  header: Header,
) {
  if (!drafts(s, repo, task).some((row) => isDeepStrictEqual(row, header)))
    throw Error("Draft changed");
  const note = s.db
    .prepare("SELECT note FROM handoff_drafts WHERE id=?")
    .get(header.id)?.note;
  if (typeof note !== "string") throw Error("Draft unavailable");
  return proposal(label, JSON.parse(note));
}

export type Pending = { header: Header; update: ReturnType<typeof proposal> };

export function consume(
  s: Store,
  repo: Identity,
  task: string,
  label: string,
  draft: Pending,
) {
  const { header, update } = draft;
  if (!isDeepStrictEqual(inspect(s, repo, task, label, header), update))
    throw Error("Draft changed");
  s.db.prepare("DELETE FROM handoff_drafts WHERE id=?").run(header.id);
}

export function pendingReview(
  home: string,
  repo: Identity,
  verify: (s: Store) => string,
  label: string | null,
) {
  function run<T>(fn: (s: Store, task: string, name: string) => T) {
    return access(home, repo.project, (s) => {
      if (!label) throw Error("Select a task");
      return fn(s, verify(s), label);
    });
  }
  return {
    headers: () => run((s, id) => drafts(s, repo, id)),
    read: (header: Header) =>
      run((s, id, name) => ({
        header,
        update: inspect(s, repo, id, name, header),
      })),
    dismiss: (draft: Pending) =>
      run((s, id, name) => consume(s, repo, id, name, draft)),
  };
}
