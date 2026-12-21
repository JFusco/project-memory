import { connect } from "../connection.ts";
import { consultation } from "../consultation.ts";
import type { Identity } from "../../projects/identity.ts";
import type { LessonHost } from "../../sessions/learning.ts";
import type { Totals } from "../../lessons/evaluation/totals.ts";

type Verify = Parameters<typeof connect>[3];
type Peer = Parameters<Verify>[0];
type Launch = NonNullable<ReturnType<Verify>> & { model: string };

function record(value: unknown): Record<string, unknown> | undefined {
  if (
    value &&
    typeof value === "object" &&
    Object.getPrototypeOf(value) === Object.prototype
  )
    return value as Record<string, unknown>;
}

// Only the first turn of a disposable chat explicitly opened by the host.
// Desktop supplies no thread scope on initialization or discovery. Compare
// actual calls against independent approval, never against the first caller.
function turnId(
  message: Record<string, unknown>,
  root: string,
  native: string,
  model: string,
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
    turn.thread_source === "agent_created_thread" &&
    turn.turn_trigger === "app_tool_create_thread" &&
    turn.workspace_kind === "project" &&
    turn.model === model &&
    !turn.parent_thread_id &&
    !turn.agent_id &&
    !turn.subagent_id &&
    !meta.parentThreadId &&
    !meta.agentId &&
    !meta.subagentId &&
    typeof turn.turn_id === "string" &&
    turn.turn_id.trim() &&
    turn.turn_id.length <= 128 &&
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
  let closed = false;
  let activeTurn: string | undefined;
  const link = connect(
    home,
    repo,
    peer,
    (source) => {
      if (closed) return;
      const current = verify(source);
      if (
        current?.agent === "codex-desktop" &&
        current.native === native &&
        current.provider === provider &&
        current.model === model
      )
        return current;
    },
    undefined,
    lessons,
  );
  const monitor = counts && consultation(link, peer, counts);
  const forward = monitor?.request ?? link.request.bind(link, peer);
  function request(message: Record<string, unknown>) {
    if (closed) throw Error("Desktop call unavailable");
    if (message.method === "tools/call") {
      const turn = turnId(message, root, native, model);
      if (!turn || (activeTurn !== undefined && turn !== activeTurn)) {
        closed = true;
        throw Error("Desktop call unavailable");
      }
      activeTurn = turn;
    }
    return forward(message);
  }
  function finish() {
    if (closed) return;
    monitor?.finish();
    closed = true;
  }
  return Object.freeze({ request, finish });
}
