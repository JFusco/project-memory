import { automated } from "../automation.ts";
import { validWorkspace } from "../workspace.ts";
import { record, turnId, validTurn } from "./pilot.ts";
import type { Identity } from "../../projects/identity.ts";

// Evidence a supervisor still lacks before any hook can authorize a turn.
// Hooks carry no thread source or trigger, and worker hooks reuse the
// parent session ID. Correlation alone therefore never grants access.
export const missingEvidence = Object.freeze([
  "submission-origin",
  "worker-attribution",
  "hook-provenance",
  "ordinary-client",
] as const);

export type Correlation =
  | "same-turn"
  | "different-turn"
  | "different-chat"
  | "different-checkout"
  | "worker-or-automation"
  | "stale"
  | "missing-hook"
  | "unrecognized";

const report = (correlation: Correlation) =>
  Object.freeze({
    version: 1 as const,
    correlation,
    authorized: false as const,
    missing: missingEvidence,
  });

const sameChat = (meta: Record<string, unknown>, session: string) => {
  const turn = record(meta["x-codex-turn-metadata"]);
  return (
    meta.threadId === session &&
    meta.sessionId === session &&
    turn?.thread_id === session &&
    turn.session_id === session
  );
};

function sameCheckout(repo: Identity, data: Record<string, unknown>) {
  try {
    return validWorkspace(repo.tree, data);
  } catch {
    // A path outside any readable checkout cannot match.
    return false;
  }
}

const delegated = (meta: Record<string, unknown>) => {
  const turn = record(meta["x-codex-turn-metadata"]);
  return Boolean(
    meta.parentThreadId ||
    meta.agentId ||
    meta.subagentId ||
    turn?.parent_thread_id ||
    turn?.agent_id ||
    turn?.subagent_id ||
    turn?.thread_source !== "user" ||
    turn.turn_trigger !== "composer",
  );
};

// A no-data diagnostic. It compares one admitted UserPromptSubmit hook,
// observed by the supervisor at `seen`, with one MCP tool call. It reads
// only identifiers and classifications, never the prompt or arguments,
// and it writes nothing. The result reports correlation, never approval.
export function correlate(
  repo: Identity,
  hook: Readonly<{ data: Record<string, unknown>; seen: number }> | undefined,
  message: Record<string, unknown>,
  now: number,
  maxAge = 60_000,
) {
  if (!hook || hook.data.hook_event_name !== "UserPromptSubmit")
    return report("missing-hook");
  const { data, seen } = hook;
  const meta = record(record(message.params)?._meta);
  if (
    message.method !== "tools/call" ||
    !meta ||
    !record(meta["x-codex-turn-metadata"])
  )
    return report("unrecognized");
  if (automated(data) || delegated(meta)) return report("worker-or-automation");
  const { session_id: session, turn_id: turn, model } = data;
  if (
    !validTurn(session) ||
    !validTurn(turn) ||
    typeof model !== "string" ||
    !Number.isFinite(seen) ||
    !Number.isFinite(now)
  )
    return report("unrecognized");
  if (seen > now || now - seen > maxAge) return report("stale");
  if (data.cwd === undefined || !sameCheckout(repo, data))
    return report("different-checkout");
  const workspaces = record(record(meta["x-codex-turn-metadata"])?.workspaces);
  if (
    !workspaces ||
    Object.keys(workspaces).length !== 1 ||
    !Object.hasOwn(workspaces, repo.root)
  )
    return report("different-checkout");
  if (!sameChat(meta, session)) return report("different-chat");
  const call = turnId(message, repo.root, session, model, "user", "composer");
  if (call === turn) return report("same-turn");
  return report(validTurn(call) ? "different-turn" : "unrecognized");
}
