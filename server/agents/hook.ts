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
) {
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
    data.is_background
  )
    return;
  if (typeof event !== "string" || !Object.hasOwn(clients[agent], event))
    return;
  const repo = identity(cwd);
  if (!validWorkspace(repo.tree, data)) return;
  const kind = clients[agent][event];
  const native = ["cursor", "grok-build"].includes(agent)
    ? data.conversation_id
    : data.session_id;
  const turn = data.generation_id ?? data.turn_id;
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
    (kind === "tool" && turn === undefined
      ? randomUUID()
      : digest(JSON.stringify(deliveryFields)));
  return access(home, repo.project, (s) =>
    operate(s, repo, key, "observe", {
      agent,
      native,
      mode: "interactive",
      eventId,
      kind,
      prompt: data.prompt,
      tool: data.tool_name,
    }),
  );
}
