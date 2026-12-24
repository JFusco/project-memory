import { canonicalPath } from "../../projects/proposal-registry.ts";
import { automated } from "../automation.ts";
import { record, validTurn } from "./pilot.ts";

export function delegated(data: Record<string, unknown>) {
  // Desktop uses both camelCase and snake_case. Reject automation hints
  // even when the same frame also claims an ordinary foreground user.
  for (const source of [data.session_source, data.sessionSource]) {
    if (source === undefined) continue;
    if (typeof source !== "string" || automated({ session_source: source }))
      return true;
  }
  for (const source of [data.thread_source, data.threadSource]) {
    if (source !== undefined && source !== "user") return true;
  }
  for (const trigger of [data.turn_trigger, data.turnTrigger]) {
    if (trigger !== undefined && trigger !== "composer") return true;
  }
  if (data.isInteractive === false || automated(data)) return true;
  return Object.keys(data).some((key) =>
    /^(?:is)?(?:background|parent|agent|subagent|worker|reviewer|automated|automation|headless|noninteractive)/i.test(
      key.replace(/[_-]/g, "").replace(/^x?codex[.:/]?/i, ""),
    ),
  );
}

// This is only a routing claim. Do not inspect the workspace on disk or
// retain any turn metadata. The installation must independently authorize it.
export function draftWorkspace(value: unknown) {
  const meta = record(value);
  const turn = record(meta?.["x-codex-turn-metadata"]);
  const roots = record(turn?.workspaces);
  if (
    !meta ||
    !turn ||
    !roots ||
    !validTurn(meta.threadId) ||
    meta.threadId !== meta.sessionId ||
    meta.threadId !== turn.thread_id ||
    meta.threadId !== turn.session_id ||
    !validTurn(turn.turn_id) ||
    turn.client_type !== "desktop_app" ||
    turn.thread_source !== "user" ||
    turn.turn_trigger !== "composer" ||
    turn.workspace_kind !== "project" ||
    delegated(meta) ||
    // Desktop uses "codex" as its client label here. Only hook payloads
    // use source for hook lifecycle events. Keep every other marker.
    delegated(turn.source === "codex" ? { ...turn, source: undefined } : turn)
  )
    return;
  const names = Object.keys(roots);
  const root = names[0];
  if (names.length !== 1 || !canonicalPath(root) || !root.isWellFormed())
    return;
  const workspace = record(roots[root]);
  if (!workspace || delegated(workspace)) return;
  return root;
}
