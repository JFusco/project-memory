import { randomUUID } from "node:crypto";
import { digest, type Identity } from "../projects/identity.ts";
import { policy, type Store } from "../store/access.ts";

type Chat = Readonly<{
  project: string;
  tree: string;
  root: string;
  agent: string;
  native: string;
  provider: string;
}>;

export type Connection = Chat & { readonly id: string };

export function chat(
  repo: Identity,
  agent: string,
  native: string,
  provider: string,
): Chat {
  if (
    !["claude", "codex", "cursor", "grok", "grok-build"].includes(agent) ||
    ![native, provider].every(
      (value) =>
        typeof value === "string" && /^[a-z0-9._-]{1,128}$/i.test(value),
    )
  )
    throw Error("Invalid connection");
  return Object.freeze({
    project: repo.project,
    tree: repo.tree,
    root: repo.root,
    agent,
    native: digest(native),
    provider,
  });
}

// The prefix excludes this reservation from every manual UUID operation.
export function connection(scope: Chat): Connection {
  return Object.freeze({ ...scope, id: "live-" + randomUUID() });
}

export function sameChat(a: Chat, b: Chat) {
  return (
    a.project === b.project &&
    a.tree === b.tree &&
    a.root === b.root &&
    a.agent === b.agent &&
    a.native === b.native &&
    a.provider === b.provider
  );
}

const incumbent =
  "id=? AND tree=? AND root=? AND agent=? AND native=? AND task IS NULL AND active=1";
const key = (c: Connection) => [c.id, c.tree, c.root, c.agent, c.native];

export function requireConnection(s: Store, c: Connection) {
  if (
    !policy(s).enabled ||
    !s.db.prepare("SELECT 1 FROM sessions WHERE " + incumbent).get(...key(c))
  )
    throw Error("Connection unavailable");
}

export function retire(s: Store, c: Connection) {
  if (
    s.db
      .prepare("UPDATE sessions SET active=0 WHERE " + incumbent)
      .run(...key(c)).changes !== 1
  )
    throw Error("Connection changed");
}

// The launcher supplies a predecessor only after witnessing its exit.
// Keep retirement and insertion in the same access transaction.
export function reserve(s: Store, c: Connection, previous?: Connection) {
  if (!policy(s).enabled) throw Error("Connection unavailable");
  if (previous) {
    if (!sameChat(c, previous)) throw Error("Different connection");
    retire(s, previous);
  }
  s.db
    .prepare(
      "INSERT INTO sessions(id,tree,root,agent,native,task,active) VALUES (?,?,?,?,?,NULL,1)",
    )
    .run(...key(c));
}
