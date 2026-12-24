import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, lstatSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { userInfo } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

export function stamp(path) {
  const s = lstatSync(path, { bigint: true });
  if (!s.isFile() || s.nlink !== 1n || s.uid !== BigInt(process.getuid()))
    throw Error();
  return [s.dev, s.ino, s.ctimeNs].join("/");
}

// Limit a signed Terminal client to an offline check outside the account home.
export function offline(native) {
  const profile = `(version 1)
    (allow default)
    (deny network*)
    (deny file-read* file-write* (subpath (param "PRIVATE_HOME")))
    (allow file-read* (literal (param "CLIENT_BINARY")))
    (deny mach-lookup (global-name "com.apple.securityd"))`;
  return [
    "/usr/bin/sandbox-exec",
    "-D",
    "PRIVATE_HOME=" + userInfo().homedir,
    "-D",
    "CLIENT_BINARY=" + native,
    "-p",
    profile,
    native,
  ];
}

function restrictedServer(run, cli, home) {
  const flag = "--disable-warning=ExperimentalWarning";
  const [section, command, args, enabled, extra] = run(process.execPath, [flag, cli, "baseline-config"]).split("\n");
  const argv = JSON.parse(args.slice("args = ".length));
  if (extra !== undefined || !Array.isArray(argv) || typeof argv[3] !== "string" ||
      section !== "[mcp_servers.project_memory_baseline]" ||
      command !== "command = " + JSON.stringify(process.execPath) ||
      args !== "args = " + JSON.stringify([flag, cli, "baseline-mcp", argv[3]]) ||
      !/^[a-f0-9]{64}$/.test(argv[3]) || enabled !== "enabled = true") throw Error();

  const frames = [
    ["initialize", { protocolVersion: "2025-11-25" }],
    ["tools/list", {}],
    ["tools/call", { name: "baseline", arguments: {} }],
    ["tools/call", { name: "autosave", arguments: {} }],
  ].map(([method, params], id) => JSON.stringify({ jsonrpc: "2.0", id, method, params }));
  const replies = run(process.execPath, argv, frames.join("\n") + "\n").split("\n").map(line => JSON.parse(line));
  const [init, list, baseline, save] = replies;
  if (replies.length !== 4 || !replies.every((v,i) => v.id === i) ||
      "instructions" in init.result || list.result.tools.length !== 1 ||
      list.result.tools[0].name !== "baseline" ||
      !baseline.error || !save.error || "result" in baseline || "result" in save) throw Error();
  return { command: process.execPath, args: argv, env: { PROJECT_MEMORY_HOME: home } };
}

// The server inherits the sample checkout as its working directory.
async function idle(root) {
  for (let i=0; i<10; i++) {
    const check = spawnSync("/usr/sbin/lsof", ["-nP", "-t", "+D", root], { timeout: 3000 });
    if (check.status === 1 && !check.stdout.length && !check.stderr.length) return true;
    await wait(250);
  }
  return false;
}

export async function sample(cli, parent, check, finished = idle, { terminalStop, environment, removedConfig } = {}) {
  const controller = new AbortController();
  const { signal } = controller;
  const stop = terminalStop ?? (() => controller.abort(Error("Check cancelled.")));
  const interrupt = terminalStop ? () => {} : stop;
  process.on("SIGINT", interrupt).on("SIGHUP", stop).on("SIGTERM", stop);
  try {
    const root = mkdtempSync(join(parent, "project-memory-check-"));
    const dirs = ["project", "memory", "config", "home", "tmp", "cache"].map(name => join(root,name));
    const [cwd, memory, config, home, tmp, cache] = dirs;
    const settings = join(root, "sample.json");
    const env = {
      PATH: "/usr/bin:/bin", HOME: home, TMPDIR: tmp, XDG_CACHE_HOME: cache,
      PROJECT_MEMORY_HOME: memory, TERM: "xterm-256color", NO_COLOR: "1",
      GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", GIT_OPTIONAL_LOCKS: "0",
      ...environment?.(config),
    };
    const run = (file, args, input) => execFileSync(file, args, {
      cwd, env, input, timeout: 25000, encoding: "utf8", stdio: "pipe",
    }).trim();
    // Keep anything added to the project or memory folder, including untracked files.
    const snapshot = () => {
      const ids = [root, ...dirs].map(path => {
        const stat = lstatSync(path, { bigint: true });
        if (!stat.isDirectory() || stat.uid !== BigInt(process.getuid())) throw Error();
        return String(stat.ino);
      });
      const names = readdirSync(root).sort();
      const paths = readdirSync(cwd, { recursive: true }).sort().map(name => join(cwd, name));
      if (names.includes("sample.json")) paths.push(settings);
      return JSON.stringify([ids, names, readdirSync(memory), paths.map(path => {
        const stat = lstatSync(path, { bigint: true });
        return [path, String(stat.ino), String(stat.ctimeNs)];
      })]);
    };
    let original, result;
    const keep = () => {
      original = undefined;
      throw Error();
    };
    const assertUnchanged = () => {
      if (!original || original !== snapshot()) keep();
    };
    const writeSettings = text => {
      assertUnchanged();
      writeFileSync(settings, text, { mode: 0o600, flag: "wx" });
      original = snapshot();
      return settings;
    };
    let stage = "Check that Git is installed and a temporary folder is available.";
    try {
      for (const dir of dirs) mkdirSync(dir, { mode: 0o700 });
      original = snapshot();
      run("/usr/bin/git", ["init", "--template=", "-q"]);
      // A detached maintenance process can change .git after the safety snapshot.
      // Only this throwaway commit opts out. The cleanup checks stay strict.
      run("/usr/bin/git", ["-c", "maintenance.auto=false", "-c", "core.hooksPath=/dev/null",
        "-c", "user.name=Sample", "-c",
        "user.email=sample@example.invalid", "commit", "--allow-empty", "-qm", "Sample"]);
      stage = "The local Project Memory check was unavailable.";
      if (readdirSync(cwd).join() !== ".git" || readdirSync(memory).length) throw Error();
      original = snapshot();
      const server = restrictedServer(run, cli, memory);
      assertUnchanged();
      stage = undefined;
      result = await check({ cwd, env, config, server, signal, run, writeSettings, assertUnchanged, keep });
    } catch (error) {
      // A synchronous child can fail before the signal handler runs.
      await wait(10);
      signal.throwIfAborted();
      if (stage) throw Error(stage);
      throw error;
    } finally {
      try {
        assertUnchanged();
        if (!(await finished(root))) throw Error();
        assertUnchanged();
        if (removedConfig && readdirSync(config).includes(removedConfig)) throw Error();
        rmSync(root, { recursive: true });
      } catch {
        throw Error("Check stopped. Sample changed or still in use. Kept " + root);
      }
      console.log("Sample removed.");
    }
    signal.throwIfAborted();
    return result;
  } finally {
    process.off("SIGINT", interrupt).off("SIGHUP", stop).off("SIGTERM", stop);
  }
}
