import { checkpoint, details } from "../decisions/checkpoint.ts";
import type { Identity } from "../projects/identity.ts";
import { session, type Session } from "../sessions/bind.ts";
import type { Store } from "../store/access.ts";
import { advance, selection } from "../store/selection.ts";
import { current } from "./current.ts";

// The caller supplies the version actually observed on this binding.
// Let access roll back the checkpoint, search entry and selection together.
export function save(
  s: Store,
  repo: Identity,
  key: unknown,
  expected: number,
  input: unknown,
) {
  return saveFor(s, repo, session(s, repo, key), expected, input);
}

export function saveFor(
  s: Store,
  repo: Identity,
  user: Session,
  expected: number,
  input: unknown,
  mode: "automatic" | "reviewed" = "reviewed",
) {
  if (!s.db.isTransaction) throw Error("Transaction required");
  const head = selection(s.db, user);
  if (head.version !== expected) throw Error("Handoff conflict");
  const value = details(input);
  const prior = current(s, user, repo.revision, head.checkpoint);
  if (
    prior &&
    !prior.item.changed &&
    prior.item.status === value.status &&
    prior.content === value.content
  )
    return { version: expected, saved: false };
  if (prior && mode === "automatic")
    return { version: expected, saved: false, reviewRequired: true };
  const entry = checkpoint(s, user, repo.revision, input);
  const version = advance(s.db, user, expected, entry.id);
  return { version, saved: true };
}
