export const root = "/disposable";
export function call(
  name: string,
  id = 1,
  chat = "chat-a",
  patch = {},
  args = {},
) {
  return {
    id,
    method: "tools/call",
    params: {
      name,
      arguments: args,
      _meta: {
        threadId: chat,
        sessionId: chat,
        "x-codex-turn-metadata": {
          thread_id: chat,
          session_id: chat,
          turn_id: "turn-1",
          thread_source: "user",
          turn_trigger: "composer",
          model: "example",
          client_type: "desktop_app",
          workspace_kind: "project",
          workspaces: { [root]: {} },
          ...patch,
        },
      },
    },
  };
}
