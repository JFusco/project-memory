import { spawnSync } from "node:child_process";

export function foregroundMode(
  pid: string,
  parent: string,
  excluded: string,
  platform = process.platform,
  run: (
    command: string,
    args: string[],
    options: { encoding: "utf8"; timeout: number },
  ) => { status: number | null; stdout: string } = spawnSync,
) {
  // Request matching PIDs only. Never retrieve a caller's prompts or arguments.
  const blocked = run(
    "/usr/bin/pgrep",
    [
      // Darwin's pgrep excludes ancestors by default.
      ...(platform === "darwin" ? ["-a"] : []),
      "-P",
      parent,
      "-f",
      excluded,
    ],
    { encoding: "utf8", timeout: 500 },
  );
  if (blocked.status === 1) return true;
  if (blocked.status !== 0) return false;
  const matches = blocked.stdout.trim().split(/\s+/);
  return (
    matches.every((value) => /^[1-9]\d*$/.test(value)) && !matches.includes(pid)
  );
}
