import { enableTools, type LessonHost } from "../sessions/learning.ts";
import { learningTools } from "../mcp/lessons.ts";
import { desktopTitles, type Invocation } from "./cursor/reply.ts";
import { permission } from "../projects/grants.ts";
import { conversation } from "../sessions/conversation.ts";
import { respond } from "../mcp/serve.ts";
import { chatTools } from "../mcp/tools.ts";
import type { ChildProcessWithoutNullStreams } from "node:child_process";
import { identity, type Identity } from "../projects/identity.ts";
import { access } from "../store/access.ts";
import {
  chat,
  firstChat,
  connection,
  requireConnection,
  reserve,
  retire,
  sameChat,
  type Connection,
} from "../sessions/connection.ts";

// Only a trusted launcher may supply this check. Client input, environment
// markers and printed configuration cannot establish these facts.
type Peer = ChildProcessWithoutNullStreams;
type Approval = {
  mode: string;
  role: string;
  agent: string;
  provider: string;
  native: string;
  cwd: string;
  desktop?: Invocation;
};
type Verify = (peer: Peer) => Approval | undefined;
const owners = new WeakMap<
  Peer,
  { home: string; scope: Connection; task: () => string | null }
>();
const ended = (peer: Peer) =>
  peer.exitCode !== null || peer.signalCode !== null;

function inspect(peer: Peer, proof: Approval | undefined) {
  if (
    !proof ||
    proof.mode !== "interactive" ||
    proof.role !== "primary" ||
    !peer.pid ||
    peer.killed ||
    ended(peer) ||
    !peer.stdout.readable ||
    !peer.stdin.writable
  )
    throw Error("Interactive connection required");
  return chat(identity(proof.cwd), proof.agent, proof.native, proof.provider);
}

export function connect(
  home: string,
  repo: Identity,
  peer: Peer,
  verify: Verify,
  abandoned?: Peer,
  lessons?: LessonHost,
) {
  if (owners.has(peer)) throw Error("Transport already used");
  const scope = connection(inspect(peer, verify(peer)));
  if (
    scope.project !== repo.project ||
    scope.root !== repo.root ||
    scope.tree !== repo.tree
  )
    throw Error("Different checkout");
  const { stdin, stdout } = peer;
  const old = abandoned && owners.get(abandoned);
  if (abandoned && (!old || old.home !== home || !ended(abandoned)))
    throw Error("Unconfirmed termination");
  let closed = false;
  function check() {
    if (closed || stdin !== peer.stdin || stdout !== peer.stdout)
      throw Error("Connection unavailable");
    const proof = verify(peer);
    if (!sameChat(scope, inspect(peer, proof)))
      throw Error("Connection unavailable");
    return proof?.desktop;
  }
  const { stamp, learning } = access(home, scope.project, (s) => {
    check();
    reserve(s, scope, old?.scope, old?.task());
    const stamp = firstChat(s, scope) ? permission(s, scope) : undefined;
    return { stamp, learning: enableTools(s, scope, stamp, lessons) };
  });
  let desktopRead: ((proof: Invocation | undefined) => boolean) | undefined;
  const memory = conversation(
    home,
    scope,
    stamp,
    () => {
      const proof = verifySource(peer);
      if (desktopRead && !desktopRead(proof))
        throw Error("Desktop invocation unavailable");
    },
    learning,
  );
  owners.set(peer, { home, scope, task: () => memory.task });

  function disconnect() {
    closed = true;
    memory.close();
  }
  peer.stdout.once("end", disconnect);
  peer.stdout.once("close", disconnect);
  peer.stdin.once("close", disconnect);
  peer.once("exit", () => {
    disconnect();
    try {
      access(home, scope.project, (s) => retire(s, scope, memory.task));
    } catch {
      // Keep an uncertain reservation closed. Only an exact, independently
      // approved replacement with evidence of this exit may retire it.
    }
  });
  function verifySource(source: Peer) {
    if (source !== peer || closed) throw Error("Connection unavailable");
    try {
      return check();
    } catch (error) {
      disconnect();
      throw error;
    }
  }
  const titles = desktopTitles(scope, (approved) => {
    desktopRead = approved;
    try {
      return memory.call("list_tasks", {});
    } finally {
      desktopRead = undefined;
    }
  });
  return Object.freeze({
    observe(source: Peer, ...args: Parameters<typeof memory.observe>) {
      verifySource(source);
      return memory.observe(...args);
    },
    desktop(source: Peer, event: Record<string, unknown>) {
      return titles(event, () => {
        const proof = verifySource(source);
        memory.available();
        return proof;
      });
    },
    request(source: Peer, message: Record<string, unknown>) {
      verifySource(source);
      memory.available();
      return respond(
        message,
        memory.call,
        learning ? learningTools : chatTools,
      );
    },
    verify(source: Peer) {
      if (source !== peer || closed) throw Error("Connection unavailable");
      try {
        access(home, scope.project, (s) => {
          check();
          requireConnection(s, scope, memory.task);
        });
      } catch (error) {
        disconnect();
        throw error;
      }
    },
  });
}
