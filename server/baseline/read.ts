import { identity, type Identity } from "../projects/identity.ts";
import { policy, type Store } from "../store/access.ts";
import { note, sections } from "./note.ts";
import { documents, stillRelevant } from "./source.ts";

export function readBaseline(
  s: Store,
  repo: Identity,
  explain = false,
  local = false,
) {
  if (!policy(s).enabled) return [];
  const rows = s.db
    .prepare(
      "SELECT section,source,text,blob,revision FROM baseline WHERE tree=? AND root=? LIMIT 7",
    )
    .all(repo.tree, repo.root);
  if (rows.length > sections.length) throw Error("Invalid baseline");
  const entries = rows.map(({ blob, revision, ...data }) => {
    if (
      typeof revision !== "string" ||
      !/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(revision)
    )
      throw Error("Invalid revision");
    return { ...note(data), blob, revision };
  });
  const deadline = local ? performance.now() + 24000 : undefined;
  const sources = documents(
    repo,
    entries.map((row) => row.source),
    deadline,
  );
  return entries
    .sort((a, b) => sections.indexOf(a.section) - sections.indexOf(b.section))
    .map(({ section, source, text, revision, blob }) => {
      const current =
        typeof blob === "string" &&
        sources.get(source) === blob &&
        stillRelevant(repo, revision, section === "state", deadline);
      const reason = !sources.has(source)
        ? "missing"
        : sources.get(source) !== blob
          ? "changed"
          : section === "state"
            ? "state"
            : "history";
      return {
        ...(explain && !current ? { reason } : {}),
        section,
        source,
        revision: revision.slice(0, 12),
        current,
        ...(current ? { text } : {}),
      };
    });
}

// The paired viewer never supplies an arbitrary filesystem location.
export function owner(s: Store, project: string) {
  const row = s.db.prepare("SELECT root,tree FROM baseline LIMIT 1").get();
  if (!row) return;
  const repo = identity(String(row.root));
  if (
    repo.project !== project ||
    repo.tree !== row.tree ||
    repo.root !== row.root
  )
    throw Error("Different checkout");
  return repo;
}

export function viewBaseline(s: Store, project: string) {
  const repo = owner(s, project);
  return repo ? readBaseline(s, repo, true) : [];
}
