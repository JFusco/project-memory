export const recipients: readonly string[] = Object.freeze([
  "claude",
  "codex",
  "codex-desktop",
  "cursor",
  "grok",
  "grok-build",
]);
export function automaticRecipient(agent: string) {
  return recipients.includes(agent);
}

// Routing and execution labels cannot identify a fixed recipient.
// Other values still need launcher verification and an exact project grant.
export function unresolvedDesktopSelection(agent: string, value: string) {
  return (
    (agent === "cursor" || agent === "grok-build") &&
    (typeof value !== "string" ||
      /^(auto|auto-smart|router|default|headless|unknown)$/i.test(value.trim()))
  );
}
