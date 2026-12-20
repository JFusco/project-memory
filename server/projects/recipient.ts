export function automaticRecipient(agent: string) {
  return [
    "claude",
    "codex",
    "codex-desktop",
    "cursor",
    "grok",
    "grok-build",
  ].includes(agent);
}
