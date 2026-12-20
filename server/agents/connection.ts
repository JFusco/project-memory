import { permission } from "../projects/grants.ts";
import { authorize, offer } from "../sessions/offer.ts";
import { respond } from "../mcp/serve.ts";
import { discoveryTools } from "../mcp/tools.ts";
import type { ChildProcessWithoutNullStreams } from "node:child_process";
import { identity, type Identity } from "../projects/identity.ts";
import { access } from "../store/access.ts";
import {
  chat,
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
};
type Verify = (peer: Peer) => Approval | undefined;
const owners = new WeakMap<Peer, { home: string; scope: Connection }>();
const ended = (peer: Peer) =>
  peer.exitCode !== null || peer.signalCode !== null;

function inspect(peer: Peer, verify: Verify) {
  const proof = verify(peer);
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
) {
  if (owners.has(peer)) throw Error("Transport already used");
  const scope = connection(inspect(peer, verify));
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
    if (
      closed ||
      stdin !== peer.stdin ||
      stdout !== peer.stdout ||
      !sameChat(scope, inspect(peer, verify))
    )
      throw Error("Connection unavailable");
  }
  const stamp = access(home, scope.project, (s) => {
    check();
    reserve(s, scope, old?.scope);
    return permission(s, scope);
  });
  owners.set(peer, { home, scope });

  function disconnect() {
    closed = true;
  }
  peer.stdout.once("end", disconnect);
  peer.stdout.once("close", disconnect);
  peer.stdin.once("close", disconnect);
  peer.once("exit", () => {
    disconnect();
    try {
      access(home, scope.project, (s) => retire(s, scope));
    } catch {
      // Keep an uncertain reservation closed. Only an exact, independently
      // approved replacement with evidence of this exit may retire it.
    }
  });
  let pending: ReturnType<typeof offer> | undefined;
  function verifySource(source: Peer) {
    if (source !== peer || closed) throw Error("Connection unavailable");
    try {
      check();
    } catch (error) {
      disconnect();
      throw error;
    }
  }
  return Object.freeze({
    request(source: Peer, message: Record<string, unknown>) {
      verifySource(source);
      access(home, scope.project, (s) => authorize(s, scope, stamp));
      return respond(
        message,
        (name) => {
          if (name !== "list_tasks" || pending) throw Error();
          pending = access(home, scope.project, (s) => {
            verifySource(source);
            return offer(s, scope, stamp);
          });
          return pending.view;
        },
        discoveryTools,
      );
    },
    verify(source: Peer) {
      if (source !== peer || closed) throw Error("Connection unavailable");
      try {
        access(home, scope.project, (s) => {
          check();
          requireConnection(s, scope);
        });
      } catch (error) {
        disconnect();
        throw error;
      }
    },
  });
}
