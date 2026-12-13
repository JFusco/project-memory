import { digest, type Identity } from "../projects/identity.ts";
import { policy, type Store } from "../store/access.ts";
import { observe } from "../capture/observe.ts";

// Only explicit UUID bindings with active=1 can authorize operations.
// Automatic rows hold routing state between the prompt and stop, never a key.
export function automatic(
  s: Store,
  repo: Identity,
  event: Record<string, unknown>,
) {
  const { agent, native, kind } = event;
  const rules = policy(s);
  if (
    !rules.enabled ||
    !rules.events ||
    typeof agent !== "string" ||
    typeof native !== "string" ||
    !/^[a-z0-9._-]{1,128}$/i.test(native)
  )
    return;
  const { tree, root } = repo;
  const hash = digest(native);
  const id = "auto-" + digest(JSON.stringify([tree, root, agent, hash]));
  const task = "auto-" + agent + "-" + id.slice(5, 17);
  const { db } = s;
  if (
    db
      .prepare("SELECT 1 FROM sessions WHERE agent=? AND native=? AND id<>?")
      .get(agent, hash, id)
  )
    return;
  if (kind === "start") return { captured: false };
  if (kind === "prompt") {
    db.prepare(
      "INSERT INTO sessions(id,tree,root,task,agent,native,active) VALUES(?,?,?,?,?,?,2) ON CONFLICT(id) DO UPDATE SET active=2",
    ).run(id, tree, root, task, agent, hash);
  } else if (
    !db.prepare("SELECT 1 FROM sessions WHERE id=? AND active=2").get(id)
  )
    return;
  const result = observe(
    s,
    { id, tree, task, agent, native: hash },
    repo.revision,
    event,
  );
  if (kind === "stop")
    db.prepare("UPDATE sessions SET active=0 WHERE id=?").run(id);
  return result;
}
