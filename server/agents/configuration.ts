import { isolatedHome } from "../privacy/isolated.ts";
import { policy } from "../store/access.ts";
import { read } from "../store/read.ts";
import { reminderOption } from "./codex/draft-reminder.ts";
import { clients } from "./hook.ts";
import { exact } from "../privacy/filter.ts";
import { fileURLToPath } from "node:url";
const file = fileURLToPath(new URL("../cli.ts", import.meta.url));
const args = ["--disable-warning=ExperimentalWarning", file];

function settings(
  agent: string,
  action: string,
  target: string,
  home?: string,
) {
  if (!Object.hasOwn(clients, agent)) throw Error("Unknown client");
  const prefix = home ? ["/usr/bin/env", "PROJECT_MEMORY_HOME=" + home] : [];
  const base = [...prefix, process.execPath, ...args, action, target, agent];
  const desktop = ["cursor", "grok-build"].includes(agent);
  const hooks = Object.fromEntries(
    Object.keys(clients[agent]).map((event) => {
      const marker =
        home && event === "PostToolUse"
          ? reminderOption(target, home)
          : undefined;
      const command = (marker ? [...base, marker] : base)
        .map((x) => "'" + x.replaceAll("'", "'\\''") + "'")
        .join(" ");
      const handler = {
        type: "command",
        command,
        ...(marker && { includeWorkspaceRoots: true }),
      };
      return [event, desktop ? [{ command }] : [{ hooks: [handler] }]];
    }),
  );
  return desktop ? { version: 1, hooks } : { hooks };
}

export function autoSettings(
  agent: string,
  tree: string,
  options: string[] = [],
  home?: string,
  project?: string,
) {
  if (!options.length) return settings(agent, "auto-hook", tree);
  if (
    agent !== "codex" ||
    options.length !== 1 ||
    options[0] !== "--draft-reminder" ||
    !home ||
    !project ||
    isolatedHome(home) !== home ||
    read(home, project, (s) => policy(s).events) !== 1
  )
    throw Error("Unavailable reminder setup");
  return settings(agent, "auto-hook", tree, home);
}
export function configuration(agent: string, key: string) {
  return {
    mcpServers: {
      project_memory: {
        command: process.execPath,
        args: [...args, "mcp", exact(key)],
      },
    },
    settings: settings(agent, "hook", key),
  };
}

export function baselineConfig(tree: string) {
  return [
    "[mcp_servers.project_memory_baseline]",
    "command = " + JSON.stringify(process.execPath),
    "args = " + JSON.stringify([...args, "baseline-mcp", tree]),
    "enabled = true",
    "",
  ].join("\n");
}
