import { isDeepStrictEqual } from "node:util";
import { desktopDraft } from "../mcp/desktop-draft.ts";
import { suggestion } from "../mcp/suggestion.ts";
import { tools } from "../mcp/tools.ts";
import { supportedSender } from "../projects/proposal-routes.ts";
import { recipients } from "../projects/recipient.ts";
import { progressTools } from "./codex/progress-tools.ts";
import { saveTools } from "./codex/save-proposal.ts";
import { clients } from "./hook.ts";

// These are instructions for separately approved operations, never grants.
const manual = {
  hooks: [] as string[],
  tasks: [] as string[],
  progress: [] as string[],
  draft: null as string | null,
  retention: false,
  savedText: false,
};
const tasks = ["history", "preview", "claim", "checkpoint"];
const terminal = {
  ...manual,
  tasks,
  hooks: ["UserPromptSubmit", "PostToolUse", "Stop"],
  draft: "suggest_lesson",
};
const editor = {
  ...manual,
  tasks,
  hooks: ["beforeSubmitPrompt", "postToolUse", "stop", "sessionStart"],
};
// resumeSaved builds this pair dynamically. The discovery test checks it.
const review = ["prepare_resume", "resume_saved"];
const desktop = {
  ...manual,
  tasks: [...review, "prepare_save", "propose_save"],
  progress: [
    "prepare_progress",
    "start_progress",
    "draft_progress",
    "stop_progress",
  ],
  draft: "prepare_lesson",
};

function client(
  id: string,
  name: string,
  connection: string,
  capability: typeof manual,
  instructions: string,
  verification: string,
) {
  return { id, name, connection, ...capability, instructions, verification };
}

const guide = [
  client(
    "claude",
    "Claude Code",
    "Terminal session",
    terminal,
    "Bind `claude` to the session ID. Use the MCP entry and optional nested [session hooks](https://code.claude.com/docs/en/hooks).",
    "Live synthetic handoff and capture tested in Terminal. Shared settings do not verify Claude Desktop.",
  ),
  client(
    "codex",
    "Codex CLI",
    "Terminal session",
    terminal,
    "Bind `codex` to the session ID. Place the command and arguments under `mcp_servers.project_memory` in session-specific TOML. Configure [hooks](https://developers.openai.com/codex/hooks/) separately.",
    "Live synthetic handoff and capture tested in the CLI. This grant cannot authorize Desktop.",
  ),
  client(
    "codex-desktop",
    "Codex Desktop",
    "Reviewed on Mac",
    desktop,
    "Check the project and six digits before reviewing a resume or save. Approve progress and lesson drafts separately.",
    "Supervised handoff and lesson trials used disposable projects. Desktop requires separate host and provider checks. No enrollment through `bind`.",
  ),
  client(
    "cursor",
    "Cursor",
    "Local editor",
    editor,
    "Use `cursor` with one workspace, its conversation ID, JSON MCP and optional version 1 hooks.",
    "Live editor capture tested. Live tool discovery remains unverified. Use the Grok terminal adapter when cursor-agent reports unified Grok Build.",
  ),
  client(
    "grok",
    "Grok CLI",
    "Terminal session",
    terminal,
    "Use `grok` with the session ID. Add the stdio command and arguments to local MCP settings. Configure [terminal hooks](https://docs.grok.com/build/features/hooks) separately.",
    "Live synthetic handoff and capture tested in Terminal. Confirm a draft on the Mac when prompted.",
  ),
  client(
    "grok-build",
    "Grok Build Agents Window",
    "Local editor",
    editor,
    "Use `grok-build` with one local workspace, its conversation ID and optional [desktop events](https://docs.grok.com/build/agents-window/hooks).",
    "Live capture tested in a local Agents Window. The shared editor hook selects this window by layout. Live tool discovery remains unverified.",
  ),
  client(
    "claude-desktop",
    "Claude Desktop",
    "Not qualified",
    manual,
    "Keep the app disconnected. Review a manual preview if permitted.",
    "Claude Code settings cannot establish a Desktop connection.",
  ),
  client(
    "grok-desktop",
    "Grok chat desktop",
    "Manual only",
    manual,
    "Use a permitted manual preview. The [connector](https://docs.grok.com/grok/connectors) requires a public endpoint.",
    "No direct integration or tunnel.",
  ),
  client(
    "grok-bot",
    "Grok Bot",
    "Disconnected",
    manual,
    "Leave disconnected.",
    "No connector, hook or automatic transfer.",
  ),
  client(
    "generic-mcp",
    "Other MCP clients",
    "Manual only",
    manual,
    "Use the manual handoff path only where permitted.",
    "Tool discovery cannot verify the recipient or authorize a transfer.",
  ),
];

export function setupCapabilities() {
  checkSetupCapabilities(guide);
  return guide.map((row) => structuredClone(row));
}

export function checkSetupCapabilities(rows: typeof guide) {
  const ids = new Set(rows.map((row) => row.id));
  if (
    ids.size !== guide.length ||
    rows.length !== guide.length ||
    recipients.some((id) => !ids.has(id))
  )
    throw Error("Incomplete client setup");
  const names = (tools: { name: string }[]) => tools.map((tool) => tool.name);
  const boundNames = names(tools).filter((name) => name !== "baseline");
  const reviewedNames = [...review, ...names(saveTools)];
  for (const [i, row] of guide.entries()) {
    const { id } = row;
    const reviewed = id === "codex-desktop";
    const session = recipients.includes(id) && !reviewed;
    const expected = {
      hooks: session ? Object.keys(clients[id]) : [],
      tasks: reviewed ? reviewedNames : session ? boundNames : [],
      progress: reviewed ? names(progressTools) : [],
      draft: reviewed
        ? desktopDraft.name
        : supportedSender(id)
          ? suggestion.name
          : null,
      retention: false,
      savedText: false,
    };
    if (!isDeepStrictEqual(rows[i], { ...row, ...expected }))
      throw Error("Unsupported setup for " + id);
  }
}
