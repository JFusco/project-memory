import type { Identity } from "../projects/identity.ts";
import { session, type Session } from "../sessions/bind.ts";
import type { Store } from "../store/access.ts";
import { selection } from "../store/selection.ts";
import { current } from "./current.ts";

export function resume(
  s: Store,
  repo: Identity,
  key: unknown,
  worktree: "clean" | "dirty" | "unknown" = "unknown",
) {
  return resumeFor(s, repo, session(s, repo, key), worktree);
}

export function resumeFor(
  s: Store,
  repo: Identity,
  user: Session,
  worktree: "clean" | "dirty" | "unknown" = "unknown",
) {
  const { version, checkpoint } = selection(s.db, user);
  const selected = current(s, user, repo.revision, checkpoint);
  if (!selected) return { version, handoff: null };
  const { item } = selected;
  const { decision, evidence, verification, failed, question, next } =
    item.details;
  return {
    version,
    handoff: {
      untrusted: true,
      done: { decision, evidence },
      checked: { reported: verification },
      blocked: { failed, question },
      next,
      savedAt: item.created,
      correctedAt: item.corrected,
      revision: item.revision,
      worktree,
      warnings: [
        ...(item.status === "interrupted" ? ["interrupted"] : []),
        ...(item.changed ? ["revision changed"] : []),
        ...(worktree === "clean" ? [] : ["worktree " + worktree]),
      ],
    },
  };
}
