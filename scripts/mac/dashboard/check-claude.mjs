import { execFileSync, spawn } from "node:child_process";
import { realpathSync } from "node:fs";
import { join } from "node:path";
import { sample as connectionSample } from "./connection-sample.mjs";

function supported(version) {
  const match = /^(\d+)\.(\d+)\.(\d+) \(Claude Code\)$/.exec(version);
  if (!match) return false;
  const [, major, minor, patch] = match.map(Number);
  return major > 2 || (major === 2 && (minor > 1 || (minor === 1 && patch >= 353)));
}

function environment(config) {
  return {
    CLAUDE_CONFIG_DIR: config, ANTHROPIC_BASE_URL: "http://127.0.0.1:0",
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1", DISABLE_AUTOUPDATER: "1",
  };
}

export async function sample(claude, cli, parent, finished) {
  let child;
  const terminalStop = () => child?.kill("SIGTERM");
  async function check({ cwd, env, server, run, writeSettings, assertUnchanged }) {
    let stage = "The local Project Memory check was unavailable.";
    try {
      const settings = writeSettings(JSON.stringify({ mcpServers: { project_memory_baseline: server } }));
      stage = "Use Claude Code 2.1.353 or newer.";
      if (!supported(run(claude, ["--version"]))) throw Error();
      stage = "Claude Code stopped. The connection is unconfirmed.";
      assertUnchanged();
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
    }
  }
  // Claude receives Terminal interrupts directly.
  return connectionSample(cli, parent, check, finished, { terminalStop, environment });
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
