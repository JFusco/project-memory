import { clean } from "../privacy/filter.ts";
import type { SkipReason } from "./skip.ts";

// Emit only dictionary entries. Unknown words, paths and arguments never become labels.
const topics = new Set(
  [
    "add change fix test tests review build deploy run search errors issue api form page header button mobile desktop color space layout cache version docs accessibility performance database query migration debug code patch config import export release branch regression restore update failed pass verify",
    "audit check compare design diagnose explain implement improve inspect investigate optimize plan refactor remove rename reproduce resolve retry revert rollback validate",
    "bug crash error failure timeout flaky broken missing slow warning warnings logs lint coverage dependency dependencies package packages install upgrade configuration",
    "commit diff git merge pull request push repository workflow pipeline ci checks conflicts documentation readme schema index storage data runtime",
    "capture memory event events filter filtering prompt tool tools hooks session dashboard viewer integration sync privacy settings",
    "component components dropdown menu navigation modal dialog focus keyboard spacing alignment overflow responsive contrast typography styles css html browser rendering image animation",
  ]
    .join(" ")
    .split(" "),
);

// Common forms are mapped to a fixed term, never stemmed into arbitrary text.
const forms = new Map([
  ["testing", "test"],
  ["tested", "test"],
  ["fixing", "fix"],
  ["fixed", "fix"],
  ["failing", "failed"],
  ["fail", "failed"],
  ["failures", "failure"],
  ["deploying", "deploy"],
  ["deployment", "deploy"],
  ["deployments", "deploy"],
  ["merging", "merge"],
  ["capturing", "capture"],
  ["captured", "capture"],
  ["skipped", "filter"],
  ["sessions", "session"],
  ["prompts", "prompt"],
  ["hook", "hooks"],
  ["pr", "pull request"],
  ["repo", "repository"],
  ["refactoring", "refactor"],
]);

const tools = new Map(
  [
    "Read Write Edit Bash Grep Glob Shell ApplyPatch apply_patch exec_command read_file edit_file shell_command",
    "write_stdin view_image update_plan list_dir list_files search_files write_file run_terminal_cmd codebase_search grep_search file_search",
    "WebSearch WebFetch ToolSearch NotebookEdit TodoWrite web_search web_fetch",
    "functions.exec functions.wait functions.exec_command functions.apply_patch functions.write_stdin functions.view_image",
  ]
    .join(" ")
    .split(" ")
    .map((name) => [name.toLowerCase(), name]),
);

type Result = { summary: string } | { reason: SkipReason };

export function summarize(event: Record<string, unknown>): Result {
  if (event.kind === "stop") return { summary: "Turn ended" };
  if (event.kind === "tool") {
    if (typeof event.tool !== "string" || !event.tool.trim())
      return { reason: "invalidMetadata" };
    const name = tools.get(event.tool.toLowerCase());
    return name ? { summary: name } : { reason: "unsupportedTool" };
  }
  if (event.kind !== "prompt") return { reason: "invalidMetadata" };
  const { prompt } = event;
  if (typeof prompt !== "string") return { reason: "invalidMetadata" };
  if (!prompt.trim()) return { reason: "emptyPrompt" };
  if (prompt.length > 2000) return { reason: "longPrompt" };
  let safe: string;
  try {
    safe = clean(prompt.replace(/[\r\n\t]/g, " "), 2000);
  } catch {
    return { reason: "privacy" };
  }
  const words = safe.toLowerCase().match(/[a-z]+/g) ?? [];
  const summary = [
    ...new Set(
      words
        .flatMap((word) => (forms.get(word) ?? word).split(" "))
        .filter((word) => topics.has(word)),
    ),
  ]
    .slice(0, 12)
    .join(" ");
  return summary ? { summary } : { reason: "noTopic" };
}
