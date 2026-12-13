import { execFileSync, spawnSync } from "node:child_process";
import { basename } from "node:path";

// The desktop app and codex exec can both inherit the same environment.
// Check the nearest client, never a distant parent running the command.
export function excludedModes(terminal: boolean) {
  const modes = terminal
    ? "exec|e|review|exec-review|mcp-server|app-server|proto"
    : "exec|e|review|exec-review";
  return "(^|[[:space:]])(" + modes + ")([[:space:]]|$)";
}
function codexHost() {
  let pid = process.ppid;
  for (let n = 0; n < 4 && pid > 1; n++) {
    const line = execFileSync(
      "/bin/ps",
      ["-p", String(pid), "-o", "ppid=,tty=,comm="],
      { encoding: "utf8", timeout: 500, stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    const match = /^(\d+)\s+(\S+)\s+(.+)$/.exec(line);
    if (!match) return false;
    const [, parent, tty, command] = match;
    const name = basename(command);
    if (name === "codex") {
      // Ask for matching PIDs only, never retrieve arguments or prompt text.
      const terminal = tty !== "??" && tty !== "?";
      const result = spawnSync(
        "/usr/bin/pgrep",
        ["-P", parent, "-f", excludedModes(terminal)],
        { encoding: "utf8", timeout: 500 },
      );
      if (
        (result.status !== 0 && result.status !== 1) ||
        result.stdout.trim().split(/\s+/).includes(String(pid))
      )
        return false;
      if (terminal) return true;
      const launcher = execFileSync("/bin/ps", ["-p", parent, "-o", "comm="], {
        encoding: "utf8",
        timeout: 500,
      }).trim();
      return (
        /^\/Applications\/(ChatGPT|Codex)\.app\//.test(command) &&
        /^\/Applications\/(ChatGPT|Codex)\.app\//.test(launcher) &&
        process.env.CODEX_INTERNAL_ORIGINATOR_OVERRIDE === "Codex Desktop"
      );
    }
    if (!["node", "zsh", "bash", "sh"].includes(name)) return false;
    pid = Number(parent);
  }
  return false;
}
export function interactive(
  agent: string,
  env: NodeJS.ProcessEnv = process.env,
  codex = codexHost,
) {
  if (
    env.CI ||
    env.CODEX_AUTOMATION_ID ||
    env.CODEX_SCHEDULED_TASK_ID ||
    env.CLAUDE_CODE_REMOTE ||
    env.CURSOR_BACKGROUND_AGENT ||
    env.PROJECT_MEMORY_PAUSED
  )
    return false;
  switch (agent) {
    case "codex":
      return codex();
    case "claude":
      return ["cli", "claude-vscode"].includes(
        env.CLAUDE_CODE_ENTRYPOINT ?? "",
      );
    case "grok":
      return env.GROK_AGENT_HOST_RUN_KIND === "interactive";
    case "cursor":
    case "grok-build":
      return Boolean(
        env.CURSOR_PROJECT_DIR &&
        env.CURSOR_CLI_MODE === "local" &&
        (env.CURSOR_EXTENSION_HOST_ROLE || env.CURSOR_LAYOUT === "glass") &&
        env.CURSOR_VERSION,
      );
    default:
      return false;
  }
}
