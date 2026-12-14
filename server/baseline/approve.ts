import { lstatSync } from "node:fs";
import { identity, type Identity } from "../projects/identity.ts";
import { policy, type Store } from "../store/access.ts";
import { note, sections } from "./note.ts";
import { documents } from "./source.ts";

// The CLI and reviewed viewer updates share this guard. A patch changes the named sections together or rolls back.
export function approve(
  s: Store,
  repo: Identity,
  reviewed: string,
  input: unknown,
) {
  if (
    !policy(s).enabled ||
    reviewed !== repo.revision ||
    !Array.isArray(input) ||
    !input.length ||
    input.length > sections.length
  )
    throw Error("Expected explicitly reviewed notes at the current commit");
  const rows = input.map(note);
  const names = new Set(rows.map((r) => r.section));
  if (names.size !== rows.length) throw Error("Duplicate section");
  const existing = s.db
    .prepare("SELECT section,text,tree,root FROM baseline")
    .all();
  const unique = new Set<string>();
  for (const row of existing) {
    if (row.tree !== repo.tree || row.root !== repo.root)
      throw Error("Different worktree");
    if (!rows.some((r) => r.section === row.section))
      unique.add(
        String(row.text).normalize("NFKC").toLowerCase().replace(/\s+/g, " "),
      );
  }
  const sources = documents(
    repo,
    rows.map((r) => r.source),
  );
  const current = identity(repo.root);
  if (
    current.project !== repo.project ||
    current.tree !== repo.tree ||
    current.root !== repo.root ||
    current.revision !== reviewed
  )
    throw Error("Checkout changed since review");
  const upsert = s.db
    .prepare(`INSERT INTO baseline(section,tree,root,source,blob,revision,text)
 VALUES(?,?,?,?,?,?,?) ON CONFLICT(section) DO UPDATE SET source=excluded.source,
 blob=excluded.blob,revision=excluded.revision,text=excluded.text`);
  for (const row of rows) {
    const blob = sources.get(row.source);
    const key = row.text.normalize("NFKC").toLowerCase().replace(/\s+/g, " ");
    if (!blob || unique.has(key)) throw Error("Missing source or duplicate");
    unique.add(key);
    upsert.run(
      row.section,
      repo.tree,
      repo.root,
      row.source,
      blob,
      reviewed,
      row.text,
    );
  }
  return { approved: rows.length, revision: reviewed.slice(0, 12) };
}

function ownerGone(root: string, tree: string) {
  try {
    return (
      !lstatSync(root, { throwIfNoEntry: false }) ||
      identity(root).tree !== tree
    );
  } catch {
    // A checkout with an unreadable identity may still own the notes.
    return false;
  }
}

export function clear(s: Store, repo: Identity) {
  const owners = s.db.prepare("SELECT DISTINCT tree,root FROM baseline").all();
  const remove = s.db.prepare("DELETE FROM baseline WHERE tree=? AND root=?");
  let removed = 0;
  for (const { tree, root } of owners) {
    if (
      (tree === repo.tree && root === repo.root) ||
      ownerGone(String(root), String(tree))
    )
      removed += Number(remove.run(tree, root).changes);
  }
  return { removed };
}
