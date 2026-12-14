import { digest } from "../projects/identity.ts";
import type { Store } from "../store/access.ts";
import { fields } from "../privacy/filter.ts";
import { approve } from "./approve.ts";
import { owner } from "./read.ts";
import { note, section } from "./note.ts";
import { documents, stillRelevant } from "./source.ts";
import { evidence } from "./evidence.ts";

function pending(s: Store, project: string, id: unknown) {
  const repo = owner(s, project);
  if (!repo) throw Error();
  const row = s.db
    .prepare(
      "SELECT source,text,revision,blob FROM baseline WHERE tree=? AND root=? AND section=?",
    )
    .get(repo.tree, repo.root, section(id));
  if (
    !row ||
    typeof row.revision !== "string" ||
    !/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(row.revision)
  )
    throw Error();
  const old = note({ section: id, source: row.source, text: row.text });
  const blob = documents(repo, [old.source]).get(old.source);
  const changed = blob !== row.blob;
  if (!changed && stillRelevant(repo, row.revision, id === "state"))
    throw Error("Already current");
  const version = digest(
    JSON.stringify([
      project,
      repo.tree,
      repo.revision,
      old,
      row.revision,
      row.blob,
    ]),
  );
  return {
    repo,
    old,
    previous: row.revision,
    version,
    changed,
    available: !!blob,
  };
}

export function review(s: Store, project: string, id: unknown) {
  const { repo, old, previous, version, changed, available } = pending(
    s,
    project,
    id,
  );
  return {
    ...old,
    previous,
    version,
    changed,
    available,
    head: repo.revision,
    ...(available ? evidence(repo, previous, old.source, changed) : {}),
  };
}

export function refresh(
  s: Store,
  project: string,
  id: unknown,
  input: unknown,
) {
  const data = fields(input, ["version", "text", "confirmed"]);
  const { repo, old, version, available } = pending(s, project, id);
  if (!available || data.confirmed !== true || data.version !== version)
    throw Error("Review required");
  return approve(s, repo, repo.revision, [{ ...old, text: data.text }]);
}
