import { clients } from "./hook.ts";
import { exact } from "../privacy/filter.ts";
import { fileURLToPath } from "node:url";
const file = fileURLToPath(new URL("../cli.ts", import.meta.url));
const args = ["--disable-warning=ExperimentalWarning", file];

function settings(agent: string, action: string, target: string) {
  if (!Object.hasOwn(clients, agent)) throw Error("Unknown client");
  const command = [process.execPath, ...args, action, target, agent]
    .map((x) => "'" + x.replaceAll("'", "'\\''") + "'")
    .join(" ");
  const desktop = ["cursor", "grok-build"].includes(agent);
  const hooks = Object.fromEntries(
    Object.keys(clients[agent]).map((event) => [
      event,
      desktop ? [{ command }] : [{ hooks: [{ type: "command", command }] }],
    ]),
  );
  return desktop ? { version: 1, hooks } : { hooks };
}
export function autoSettings(agent: string, tree: string) {
  return settings(agent, "auto-hook", tree);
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
