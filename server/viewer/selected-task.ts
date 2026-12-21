import { existsSync } from "node:fs";
import type { Store } from "../store/access.ts";
import type { Scope } from "../sessions/bind.ts";
import { identity } from "../projects/identity.ts";
import { history, preview } from "../retrieval/history.ts";
import { claim } from "../handoffs/claim.ts";
import { correct } from "../decisions/correct.ts";
import { forget } from "../retention/forget.ts";

export function selectedTask(
  s: Store,
  project: string,
  scope: Scope,
  input: Record<string, unknown>,
): unknown {
  const { action, id } = input;
  const row = s.db
    .prepare("SELECT root FROM sessions WHERE tree=? AND task=? LIMIT 1")
    .get(scope.tree, scope.task);
  if (!row) throw Error();
  if (action === "forget") return forget(s, scope, id);
  if (!existsSync(String(row.root))) {
    if (action !== "history") throw Error("Missing checkout");
    return history(
      s,
      scope,
      "",
      input.query,
      id,
      input.kind,
      Number(input.offset ?? 0),
    );
  }
  const repo = identity(String(row.root));
  if (repo.project !== project || repo.tree !== scope.tree) throw Error();
  switch (action) {
    case "history":
      return history(
        s,
        scope,
        repo.revision,
        input.query,
        id,
        input.kind,
        Number(input.offset ?? 0),
      );
    case "preview":
      return preview(s, scope, repo.revision, id);
    case "claim":
      return claim(s, scope, repo.revision, id, "viewer");
    case "correct":
      return correct(s, scope, repo.revision, id, input.details);
    default:
      throw Error();
  }
}
