// Agents Window follows the desktop hook protocol. It is separate from Grok chat.
export const desktop = {
  beforeSubmitPrompt: "prompt",
  postToolUse: "tool",
  stop: "stop",
} as const;
