import { firstContext } from "../baseline/context.ts";
import { normalize } from "./normalize.ts";
import { desktop } from "./grok/desktop.ts";
import { validWorkspace } from "./workspace.ts";
import { codex } from "./codex/events.ts";
import { claude } from "./claude/events.ts";
import { cursor } from "./cursor/events.ts";
import { grok } from "./grok/events.ts";
import { identity } from "../projects/identity.ts";
import { access } from "../store/access.ts";
import { operate } from "../sessions/operate.ts";
import { automatic } from "../sessions/automatic.ts";
import { draftReminder, reminderOption } from "./codex/draft-reminder.ts";
import { codexHost, interactive } from "./interactive.ts";
import { automated } from "./automation.ts";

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
  marker?: string,
) {
  // The Mac editor and the local Agents Window share .cursor/hooks.json.
  if (
    tree !== undefined &&
    agent === "cursor" &&
    process.env.CURSOR_LAYOUT === "glass"
  )
    agent = "grok-build";
  const { hook_event_name: event } = data;
  if (!Object.hasOwn(clients, agent) || automated(data)) return;
  if (typeof event !== "string" || !Object.hasOwn(clients[agent], event))
    return;
  const repo = identity(cwd);
  let isDesktop = false;
  if (
    tree !== undefined &&
    (tree !== repo.tree ||
      !interactive(agent, process.env, () => {
        const host = codexHost();
        isDesktop = host === "desktop";
        return Boolean(host);
      }))
  )
    return;
  const marked =
    tree !== undefined &&
    agent === "codex" &&
    event === "PostToolUse" &&
    marker === reminderOption(repo.tree, home);
  if (!validWorkspace(repo.tree, data, marked ? repo : undefined)) return;
  const kind = clients[agent][event];
  const input = normalize(agent, event, kind, data, tree !== undefined);
  if (!input) return;
  const { native, eventId } = input;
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
    if (marked && isDesktop && accepted.captured) {
      try {
        return draftReminder(s, repo, native, data);
      } catch {
        // A failed advisory claim must not roll back a recorded edit.
        return;
      }
    }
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
