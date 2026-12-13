import { clients } from "./hook.ts";
import { exact } from "../privacy/filter.ts";
import { fileURLToPath } from "node:url";
export function configuration(agent: string, key: string) {
  if (!Object.hasOwn(clients, agent)) throw Error("Unknown client");
  const file = fileURLToPath(new URL("../cli.ts", import.meta.url));
  const args = ["--disable-warning=ExperimentalWarning", file];
  const entry = {
    command: process.execPath,
    args: [...args, "mcp", exact(key)],
  };
  const command = [process.execPath, ...args, "hook", key, agent]
    .map((x) => "'" + x.replaceAll("'", "'\\''") + "'")
    .join(" ");
  const hooks = Object.fromEntries(
    Object.keys(clients[agent]).map((event) => [
      event,
      ["cursor", "grok-build"].includes(agent)
        ? [{ command }]
        : [{ hooks: [{ type: "command", command }] }],
    ]),
  );
  return {
    mcpServers: { project_memory: entry },
    settings: ["cursor", "grok-build"].includes(agent)
      ? { version: 1, hooks }
      : { hooks },
  };
}
