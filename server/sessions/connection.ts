import { automaticRecipient } from "../projects/recipient.ts";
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
    !automaticRecipient(agent) ||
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
  "id=? AND tree=? AND root=? AND agent=? AND native=? AND task IS ? AND active=1";
// A Codex thread may move between clients. Share the reservation and
// reuse guard only. The live proof and grant keep the exact recipient.
const namespace = (c: Connection) =>
  c.agent === "codex-desktop" ? "codex" : c.agent;
const key = (c: Connection) => [c.id, c.tree, c.root, namespace(c), c.native];

export function requireConnection(
  s: Store,
  c: Connection,
  task: string | null = null,
) {
  if (
    !policy(s).enabled ||
    !s.db
      .prepare("SELECT 1 FROM sessions WHERE " + incumbent)
      .get(...key(c), task)
  )
    throw Error("Connection unavailable");
}

export function retire(s: Store, c: Connection, task: string | null = null) {
  if (
    s.db
      .prepare("UPDATE sessions SET active=0 WHERE " + incumbent)
      .run(...key(c), task).changes !== 1
  )
    throw Error("Connection changed");
}

// The launcher supplies a predecessor only after witnessing its exit.
// Keep retirement and insertion in the same access transaction.
export function reserve(
  s: Store,
  c: Connection,
  previous?: Connection,
  previousTask: string | null = null,
) {
  if (!policy(s).enabled) throw Error("Connection unavailable");
  if (previous) {
    if (!sameChat(c, previous)) throw Error("Different connection");
    retire(s, previous, previousTask);
  }
  s.db
    .prepare(
      "INSERT INTO sessions(id,tree,root,agent,native,task,active) VALUES (?,?,?,?,?,NULL,1)",
    )
    .run(...key(c));
}

// An authorized replacement transport can reserve a reused native ID, but
// automatic memory always requires a fresh chat, even after a hard exit.
export function firstChat(s: Store, c: Connection) {
  return !s.db
    .prepare(
      "SELECT 1 FROM sessions WHERE agent=? AND native=? AND id GLOB 'live-*' AND id<>?",
    )
    .get(namespace(c), c.native, c.id);
}

export function assign(s: Store, c: Connection, task: string) {
  if (
    s.db
      .prepare("UPDATE sessions SET task=? WHERE " + incumbent)
      .run(task, ...key(c), null).changes !== 1
  )
    throw Error("Binding changed");
}
