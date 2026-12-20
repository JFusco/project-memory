import type { Invocation } from "../../../../server/agents/cursor/reply.ts";

export function sequence(
  root: string,
  native = "selected",
  call = "first call",
) {
  const common = {
    conversation_id: native,
    workspace_roots: [root],
    generation_id: "turn",
    model_id: "fixed",
    tool_use_id: call,
  };
  const server = {
    ...common,
    mcp_server_name: "project_memory",
    tool_name: "list_tasks",
    tool_input: "{}",
  };
  const command = "local placeholder";
  return [
    { ...server, hook_event_name: "beforeMCPExecution", command },
    { ...server, hook_event_name: "afterMCPExecution" },
    {
      ...common,
      hook_event_name: "postToolUse",
      tool_name: "MCP:list_tasks",
      tool_input: {},
    },
  ].map((event): Invocation => ({
    event,
    command,
    generation: "turn",
    call,
    model: "fixed",
  }));
}
