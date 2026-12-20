import { randomUUID } from "node:crypto";
import { digest } from "../projects/identity.ts";

// Dispatch has already checked the client event and its workspace.
export function normalize(
  agent: string,
  event: string,
  kind: string,
  data: Record<string, unknown>,
  automatic: boolean,
) {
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
    ((kind === "tool" || (automatic && kind === "stop")) && turn === undefined
      ? randomUUID()
      : digest(JSON.stringify(deliveryFields)));
  return {
    agent,
    native,
    mode: "interactive",
    eventId,
    kind,
    prompt: data.prompt,
    tool: data.tool_name,
  };
}
