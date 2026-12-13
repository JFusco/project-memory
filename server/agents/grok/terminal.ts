import { execFileSync, spawnSync } from "node:child_process";
import { basename } from "node:path";
import { baselineContext } from "../../baseline/context.ts";
import { identity } from "../../projects/identity.ts";
import { access, policy } from "../../store/access.ts";
import { interactive } from "../interactive.ts";

// Project-scoped stdio launches do not always receive the hook run-kind signal.
// Require a terminal parent and exclude noninteractive modes without reading arguments.
export function terminal() {
  if (
    !interactive("grok", {
      ...process.env,
      GROK_AGENT_HOST_RUN_KIND:
        process.env.GROK_AGENT_HOST_RUN_KIND ?? "interactive",
    })
  )
    return false;
  const pid = String(process.ppid);
  const parent = execFileSync(
    "/bin/ps",
    ["-p", pid, "-o", "ppid=,tty=,comm="],
    { encoding: "utf8", timeout: 500, stdio: ["ignore", "pipe", "ignore"] },
  ).trim();
  const match = /^(\d+)\s+(\S+)\s+(.+)$/.exec(parent);
  if (
    !match ||
    match[2].startsWith("?") ||
    !["grok", "cursor-agent"].includes(basename(match[3]))
  )
    return false;
  const blocked = spawnSync(
    "/usr/bin/pgrep",
    [
      "-P",
      match[1],
      "-f",
      "[[:space:]](-p[^[:space:]]*|--single|--prompt-file|--prompt-json|--headless|--output-format|--print|exec|review|acp|mcp-server)([[:space:]=]|$)",
    ],
    { encoding: "utf8", timeout: 500 },
  );
  return (
    blocked.status === 1 ||
    (blocked.status === 0 && !blocked.stdout.trim().split(/\s+/).includes(pid))
  );
}

export function terminalBaseline(
  home: string,
  cwd: string,
  tree: string,
  eligible: () => boolean,
) {
  return () => {
    const repo = identity(cwd);
    if (!tree || repo.tree !== tree || !eligible()) throw Error();
    return access(home, repo.project, (s) => {
      if (!policy(s).events) throw Error();
      return baselineContext(s, repo);
    });
  };
}
