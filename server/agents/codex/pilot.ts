import { connect } from "../connection.ts";
import { consultation } from "../consultation.ts";
import type { Identity } from "../../projects/identity.ts";
import type { LessonHost } from "../../sessions/learning.ts";
import type { Totals } from "../../lessons/evaluation/totals.ts";

type Verify = Parameters<typeof connect>[3];
type Peer = Parameters<Verify>[0];
type Launch = NonNullable<ReturnType<Verify>> & {
  model: string;
  // Only a trusted supervisor can attest an ordinary user submission.
  // Pin the approved client labels and obtain each current ID independently.
  userTurn?: Readonly<{ source: string; trigger: string; id: string }>;
};

export function record(value: unknown): Record<string, unknown> | undefined {
  if (
    value &&
    typeof value === "object" &&
    Object.getPrototypeOf(value) === Object.prototype
  )
    return value as Record<string, unknown>;
}

export function validTurn(id: unknown): id is string {
  return (
    typeof id === "string" &&
    id.length > 0 &&
    id.length <= 128 &&
    id.trim() === id
  );
}

// Desktop supplies no thread scope on initialization or discovery.
export function turnId(
  message: Record<string, unknown>,
  root: string,
  native: string,
  model: string,
  source: string,
  trigger: string,
) {
  const meta = record(record(message.params)?._meta);
  const turn = record(meta?.["x-codex-turn-metadata"]);
  const workspaces = record(turn?.workspaces);
  return (
    meta?.threadId === native &&
    meta.sessionId === native &&
    turn?.thread_id === native &&
    turn.session_id === native &&
    turn.client_type === "desktop_app" &&
    turn.thread_source === source &&
    turn.turn_trigger === trigger &&
    turn.workspace_kind === "project" &&
    turn.model === model &&
    !turn.parent_thread_id &&
    !turn.agent_id &&
    !turn.subagent_id &&
    !meta.parentThreadId &&
    !meta.agentId &&
    !meta.subagentId &&
    validTurn(turn.turn_id) &&
    workspaces &&
    Object.keys(workspaces).length === 1 &&
    Object.hasOwn(workspaces, root) &&
    record(workspaces[root]) &&
    turn.turn_id
  );
}

// The supervisor owns this exclusive pipe, the launch receipt and all grants.
// Revalidate the live process and consent independently of JSON-RPC metadata.
export function desktopPilot(
  home: string,
  repo: Identity,
  peer: Peer,
  verify: (source: Peer) => Launch | undefined,
  lessons: LessonHost,
  counts?: Totals,
) {
  const initial = verify(peer);
  if (!initial || initial.agent !== "codex-desktop" || !initial.model?.trim())
    throw Error("Desktop launch required");
  const { native, model, provider } = initial;
  const { root } = repo;
  const ordinary = initial.userTurn !== undefined;
  const source = initial.userTurn?.source ?? "agent_created_thread";
  const trigger = initial.userTurn?.trigger ?? "app_tool_create_thread";
  if (
    ordinary &&
    (source !== "user" ||
      trigger !== "composer" ||
      !validTurn(initial.userTurn?.id))
  )
    throw Error("Desktop submission required");
  let closed = false;
  let activeTurn = initial.userTurn?.id;
  const retired = new Set<string>();
  const link = connect(
    home,
    repo,
    peer,
    (transport) => {
      if (closed) return;
      const current = verify(transport);
      const submitted = current?.userTurn;
      if (
        current?.agent === "codex-desktop" &&
        current.native === native &&
        current.provider === provider &&
        current.model === model &&
        (ordinary
          ? submitted?.source === source &&
            submitted.trigger === trigger &&
            submitted.id === activeTurn
          : submitted === undefined)
      )
        return current;
    },
    undefined,
    lessons,
  );
  const monitor = counts && consultation(link, peer, counts);
  const forward = monitor?.request ?? link.request.bind(link, peer);
  function advance(turn: unknown) {
    if (
      !validTurn(turn) ||
      retired.has(turn) ||
      (!ordinary && activeTurn && activeTurn !== turn)
    ) {
      closed = true;
      return false;
    }
    // The legacy app-created path pins its first call. For ordinary chats
    // connect checks the independently attested turn again inside the lock.
    if (activeTurn && turn !== activeTurn) retired.add(activeTurn);
    activeTurn = turn;
    return true;
  }
  function hostTurn() {
    try {
      return verify(peer)?.userTurn?.id;
    } catch {
      return;
    }
  }
  function request(message: Record<string, unknown>) {
    if (closed) throw Error("Desktop call unavailable");
    const call = message.method === "tools/call";
    if (!ordinary && !call) return forward(message);
    const turn = call
      ? turnId(message, root, native, model, source, trigger)
      : hostTurn();
    if (!advance(turn)) throw Error("Desktop call unavailable");
    return forward(message);
  }
  function finish() {
    if (closed) return;
    // An approved later answer may have produced no MCP frames at all.
    try {
      if (monitor && (!ordinary || advance(hostTurn()))) monitor.finish();
    } finally {
      closed = true;
    }
  }
  return Object.freeze({ request, finish });
}
