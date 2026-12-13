import { randomUUID } from "node:crypto";
import { digest, type Identity } from "../projects/identity.ts";
import { policy, type Store } from "../store/access.ts";
import { exact, slug } from "../privacy/filter.ts";
export type Scope = { tree: string; task: string };
export type Session = Scope & { id: string; agent: string; native: string };
export function bind(
  s: Store,
  repo: Identity,
  task: unknown,
  agent: unknown,
  native: unknown,
  mode: unknown,
) {
  if (
    !policy(s).enabled ||
    mode !== "interactive" ||
    typeof agent !== "string" ||
    !["claude", "codex", "cursor", "grok", "grok-build", "manual"].includes(
      agent,
    )
  )
    throw Error("Interactive session required");
  const id = randomUUID();
  s.db
    .prepare(
      "INSERT INTO sessions(id,tree,root,task,agent,native,active) VALUES(?,?,?,?,?,?,1)",
    )
    .run(
      id,
      repo.tree,
      repo.root,
      slug(task),
      agent,
      digest(
        typeof native === "string" && /^[a-z0-9._-]{1,128}$/i.test(native)
          ? native
          : slug(native),
      ),
    );
  return { session: id, task, agent };
}
export function session(s: Store, repo: Identity, id: unknown) {
  const row = s.db
    .prepare(
      "SELECT id,tree,task,agent,native FROM sessions WHERE id=? AND tree=? AND root=? AND active=1",
    )
    .get(exact(id), repo.tree, repo.root) as Session | undefined;
  if (!row || !policy(s).enabled) throw Error("Session unavailable");
  return row;
}
