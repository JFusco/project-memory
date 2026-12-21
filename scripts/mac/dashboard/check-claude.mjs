import { execFileSync, spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, lstatSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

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

function supported(version) {
  const match = /^(\d+)\.(\d+)\.(\d+) \(Claude Code\)$/.exec(version);
  if (!match) return false;
  const [, major, minor, patch] = match.map(Number);
  return major > 2 || (major === 2 && (minor > 1 || (minor === 1 && patch >= 353)));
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

export async function sample(claude, cli, parent, finished = idle) {
  let child;
  const stop = () => child?.kill("SIGTERM");
  const interrupt = () => {}; // Claude receives Terminal interrupts directly.
  process.on("SIGINT", interrupt).on("SIGHUP", stop).on("SIGTERM", stop);
  try {
    const root = mkdtempSync(join(parent, "project-memory-check-"));
    const dirs = ["project", "memory", "config", "home", "tmp", "cache"].map(name => join(root,name));
    const [cwd, memory, config, home, tmp, cache] = dirs;
    const settings = join(root, "sample.json");
    const env = {
      PATH: "/usr/bin:/bin", HOME: home, TMPDIR: tmp, XDG_CACHE_HOME: cache,
      CLAUDE_CONFIG_DIR: config, PROJECT_MEMORY_HOME: memory, TERM: "xterm-256color", NO_COLOR: "1",
      ANTHROPIC_BASE_URL: "http://127.0.0.1:0", CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
      DISABLE_AUTOUPDATER: "1", GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null",
      GIT_OPTIONAL_LOCKS: "0",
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
    let original;
    let stage = "Check that Git is installed and a temporary folder is available.";
    try {
      for (const dir of dirs) mkdirSync(dir, { mode: 0o700 });
      original = snapshot();
      run("/usr/bin/git", ["init", "--template=", "-q"]);
      run("/usr/bin/git", ["-c", "core.hooksPath=/dev/null", "-c", "user.name=Sample", "-c",
        "user.email=sample@example.invalid", "commit", "--allow-empty", "-qm", "Sample"]);
      stage = "The local Project Memory check was unavailable.";
      if (readdirSync(cwd).join() !== ".git" || readdirSync(memory).length) throw Error();
      original = snapshot();
      const server = restrictedServer(run, cli, memory);
      if (snapshot() !== original) throw Error();
      writeFileSync(settings, JSON.stringify({ mcpServers: { project_memory_baseline: server } }),
        { mode: 0o600, flag: "wx" });
      original = snapshot();
      stage = "Use Claude Code 2.1.353 or newer.";
      if (!supported(run(claude, ["--version"]))) throw Error();
      stage = "Claude Code stopped. The connection is unconfirmed.";
      if (snapshot() !== original) throw Error();
      console.log("Type /mcp. Look for project_memory_baseline, connected, with just the baseline tool.");
      console.log("Do not sign in or enter a prompt. Press Esc to go back, then Ctrl-C twice to exit.");
      child = spawn(claude, ["--bare", "--setting-sources", "project", "--strict-mcp-config",
        "--mcp-config", settings, "--tools", ""], { cwd, env, stdio: "inherit" });
      const complete = await new Promise((resolve, reject) => {
        child.once("error", reject);
        child.once("close", code => resolve(code === 0));
      });
      if (!complete) throw Error();
    } catch {
      throw Error(stage);
    } finally {
      child = undefined;
      try {
        if (!original || original !== snapshot() || !(await finished(root)) ||
            original !== snapshot()) throw Error();
        rmSync(root, { recursive: true });
      } catch {
        throw Error("Check stopped. Sample changed or still in use. Kept " + root);
      }
      console.log("Sample removed.");
    }
  } finally {
    process.off("SIGINT", interrupt).off("SIGHUP", stop).off("SIGTERM", stop);
  }
}

if (import.meta.main) {
  process.umask(0o077);
  try {
    if (!process.stdin.isTTY || process.argv.length !== 3) throw Error("Run check-claude.command in Terminal.");
    const parent = realpathSync(execFileSync("/usr/bin/getconf", ["DARWIN_USER_TEMP_DIR"], {encoding:"utf8"}).trim());
    await sample(process.argv[2], join(import.meta.dirname,"engine/server/cli.ts"), parent);
  } catch(error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
