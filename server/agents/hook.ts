import { firstContext } from "../baseline/context.ts";
import { randomUUID } from "node:crypto";
import { desktop } from "./grok/desktop.ts";
import { validWorkspace } from "./workspace.ts";
import { codex } from "./codex/events.ts";
import { claude } from "./claude/events.ts";
import { cursor } from "./cursor/events.ts";
import { grok } from "./grok/events.ts";
import { digest, identity } from "../projects/identity.ts";
import { access } from "../store/access.ts";
import { operate } from "../sessions/operate.ts";
import { automatic } from "../sessions/automatic.ts";
import { interactive } from "./interactive.ts";

export const clients: Record<string, Record<string, string>> = {
  codex,
  claude,
  cursor,
  grok,
  "grok-build": desktop,
};
export function hook(
  home: string,
  cwd: string,
  key: string,
  agent: string,
  data: Record<string, unknown>,
  tree?: string,
) {
  // The Mac editor and the local Agents Window share .cursor/hooks.json.
  if (
    tree !== undefined &&
    agent === "cursor" &&
    process.env.CURSOR_LAYOUT === "glass"
  )
    agent = "grok-build";
  const { hook_event_name: event, source } = data;
  if (
    !Object.hasOwn(clients, agent) ||
    data.agent_id ||
    data.worker_id ||
    data.is_automated ||
    data.is_reviewer ||
    (data.mode !== undefined && data.mode !== "interactive") ||
    (source !== undefined &&
      (typeof source !== "string" ||
        !["interactive", "startup", "resume"].includes(source))) ||
    data.subagent_id ||
    data.agent_type ||
    data.parent_session_id ||
    data.is_subagent ||
    data.non_interactive ||
    data.automation ||
    data.is_background ||
    data.is_background_agent ||
    data.automation_id ||
    data.is_headless ||
    data.is_automation ||
    data.is_non_interactive ||
    data.is_interactive === false ||
    data.interactive === false ||
    data.parent_id ||
    data.subagent_type ||
    data.reviewer_id ||
    (data.session_source !== undefined &&
      !["cli", "vscode", "interactive", "desktop"].includes(
        String(data.session_source),
      ))
  )
    return;
  if (typeof event !== "string" || !Object.hasOwn(clients[agent], event))
    return;
  const repo = identity(cwd);
  if (tree !== undefined && (tree !== repo.tree || !interactive(agent))) return;
  if (!validWorkspace(repo.tree, data)) return;
  const kind = clients[agent][event];
  const native = ["cursor", "grok-build"].includes(agent)
    ? (data.conversation_id ?? (kind === "start" ? data.session_id : undefined))
    : data.session_id;
  // Desktop sessionStart can precede generation of the first turn ID.
  const generation =
    kind === "start" && data.generation_id === ""
      ? undefined
      : data.generation_id;
  const turn = generation ?? data.turn_id ?? data.prompt_id;
  if (
    turn !== undefined &&
    (typeof turn !== "string" || !turn || turn.length > 128)
  )
    return;
  const deliveryFields = [event, turn ?? data.prompt, data.tool_name];
  if (kind === "prompt" && turn !== undefined) deliveryFields.push(data.prompt);
  const eventId =
    data.tool_use_id ??
    data.event_id ??
    ((kind === "tool" || (tree !== undefined && kind === "stop")) &&
    turn === undefined
      ? randomUUID()
      : digest(JSON.stringify(deliveryFields)));
  const input = {
    agent,
    native,
    mode: "interactive",
    eventId,
    kind,
    prompt: data.prompt,
    tool: data.tool_name,
  };
  return access(home, repo.project, (s) => {
    if (tree === undefined) {
      if (kind !== "start") operate(s, repo, key, "observe", input);
      return;
    }
    const accepted = automatic(s, repo, input);
    if (
      !accepted ||
      typeof native !== "string" ||
      typeof eventId !== "string" ||
      !eventId ||
      eventId.length > 128
    )
      return;
    if (
      kind !== "start" &&
      !(
        event === "UserPromptSubmit" &&
        (agent === "codex" || agent === "claude") &&
        typeof data.prompt === "string"
      )
    )
      return;
    try {
      const text = firstContext(s, repo, agent, native);
      if (!text) return;
      if (kind === "start") return { additional_context: text };
      return {
        hookSpecificOutput: { hookEventName: event, additionalContext: text },
      };
    } catch {
      // A missing source must never roll back accepted observations.
      return;
    }
  });
}
