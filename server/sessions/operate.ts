import { resume } from "../handoffs/resume.ts";
import { save } from "../handoffs/save.ts";
import { baselineContext } from "../baseline/context.ts";
import type { Identity } from "../projects/identity.ts";
import type { Store } from "../store/access.ts";
import { session, type Session } from "./bind.ts";
import { history, preview } from "../retrieval/history.ts";
import { claim } from "../handoffs/claim.ts";
import { checkpoint } from "../decisions/checkpoint.ts";
import { correct } from "../decisions/correct.ts";
import { forget } from "../retention/forget.ts";
import { observe } from "../capture/observe.ts";
export function operate(
  s: Store,
  repo: Identity,
  key: unknown,
  action: string,
  input: Record<string, unknown>,
) {
  const user = session(s, repo, key);
  const rev = repo.revision;
  switch (action) {
    case "baseline":
      return baselineContext(s, repo);
    case "history":
      return history(
        s,
        user,
        rev,
        input.query,
        undefined,
        input.kind,
        Number(input.offset ?? 0),
      );
    case "preview":
      return preview(s, user, rev, input.id);
    case "claim":
      return claim(s, user, rev, input.id, user.id);
    case "checkpoint":
      return checkpoint(s, user, rev, input);
    case "correct":
      return correct(s, user, rev, input.id, input.details);
    case "forget":
      return forget(s, user, input.id);
    case "observe":
      return observe(s, user, rev, input);
    case "close":
      s.db.prepare("UPDATE sessions SET active=0 WHERE id=?").run(user.id);
      return { closed: true };
    default:
      throw Error("Unknown operation");
  }
}

// A separate entry point keeps these actions out of legacy key-based calls.
export function operateManual(
  s: Store,
  repo: Identity,
  owner: Session,
  action: string,
  input: Record<string, unknown>,
  observed?: number,
) {
  const user = session(s, repo, owner.id);
  if (
    user.agent !== "manual" ||
    user.native !== owner.native ||
    user.task !== owner.task
  )
    throw Error();
  if (action === "resume") return resume(s, repo, owner.id);
  if (action === "save" && observed !== undefined)
    return save(s, repo, owner.id, observed, input);
  throw Error();
}
