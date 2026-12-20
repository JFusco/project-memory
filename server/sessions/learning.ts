import { learningEpoch } from "../projects/learning.ts";
import { permission } from "../projects/grants.ts";
import type { Store } from "../store/access.ts";
import type { Connection } from "./connection.ts";
import type { Rule } from "../lessons/rule.ts";
import type { Proposal } from "../lessons/sharing/eligible.ts";

// Supplied by the trusted launcher. Never accept these via MCP, a settings
// file in the project or an agent message. Re-read current rules per call.
export type LessonHost = Readonly<{
  version: 1;
  rules: () => readonly Rule[];
  share?: () => Proposal | undefined;
}>;

export function enableTools(
  s: Store,
  c: Connection,
  grant: string | undefined,
  host?: LessonHost,
) {
  if (
    !host ||
    host.version !== 1 ||
    typeof host.rules !== "function" ||
    !["claude", "codex", "codex-desktop", "grok"].includes(c.agent) ||
    !grant ||
    permission(s, c) !== grant
  )
    return;
  const epoch = learningEpoch(s, c.project);
  if (epoch) return Object.freeze({ epoch, host });
}

export type Learning = ReturnType<typeof enableTools>;
