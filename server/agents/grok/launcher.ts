import { foregroundMode } from "../foreground.ts";
import { execFileSync } from "node:child_process";
import { basename, join } from "node:path";
import { homedir } from "node:os";

type Host = { parent: string; tty: string; command: string };

function processInfo(pid: string): Host | undefined {
  if (!/^[1-9]\d*$/.test(pid)) return;
  const line = execFileSync(
    "/bin/ps",
    ["-p", pid, "-o", "ppid=,uid=,tty=,comm="],
    { encoding: "utf8", timeout: 500, stdio: ["ignore", "pipe", "ignore"] },
  ).trim();
  const match = /^(\d+)\s+(\d+)\s+(\S+)\s+(.+)$/.exec(line);
  if (!match || Number(match[2]) !== process.getuid?.()) return;
  return { parent: match[1], tty: match[3], command: match[4] };
}

export const blockedModes =
  "[[:space:]](-p[^[:space:]]*|--single|--prompt-file|--prompt-json|--headless|--output-format|--print|agent|exec|review|acp|mcp-server)([[:space:]=]|$)";

// The native chat launches stdio through its detached runtime. Match exactly
// those two intermediaries, never walk past an unrelated or nested client.
export function launcher(
  pid = String(process.ppid),
  inspect = processInfo,
  allowed = foregroundMode,
  home = homedir(),
) {
  let host = inspect(pid);
  if (!host) return false;
  const prefix = join(home, ".grok", "runtime") + "/";
  if (
    host.command.startsWith(prefix) &&
    /^[0-9a-f]{64}\/node\/bin\/node$/.test(host.command.slice(prefix.length))
  ) {
    if (!host.tty.startsWith("?")) return false;
    const shell = inspect(host.parent);
    if (!shell || shell.command !== "/bin/sh" || !shell.tty.startsWith("?"))
      return false;
    pid = shell.parent;
    host = inspect(pid);
  }
  return (
    !!host &&
    !host.tty.startsWith("?") &&
    ["grok", "cursor-agent"].includes(basename(host.command)) &&
    allowed(pid, host.parent, blockedModes)
  );
}
