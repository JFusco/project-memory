import { execFileSync } from "node:child_process";
import { lstatSync, realpathSync, unlinkSync, writeFileSync } from "node:fs";
import { userInfo } from "node:os";
import { join } from "node:path";
import { sample } from "./connection-sample.mjs";
import { discover } from "./codex-discovery.mjs";

function settings(server) {
  const base = [
    'cli_auth_credentials_store = "file"',
    'mcp_oauth_credentials_store = "file"',
    "check_for_update_on_startup = false",
    "[analytics]",
    "enabled = false",
    "[history]",
    'persistence = "none"',
  ];
  if (server)
    base.push(
      "[mcp_servers.project_memory_baseline]",
      "command = " + JSON.stringify(server.command),
      "args = " + JSON.stringify(server.args),
      "enabled = true",
      "env = { PROJECT_MEMORY_HOME = " +
        JSON.stringify(server.env.PROJECT_MEMORY_HOME) +
        " }",
    );
  return base.join("\n") + "\n";
}

function stamp(path) {
  const s = lstatSync(path, { bigint: true });
  if (!s.isFile() || s.nlink !== 1n || s.uid !== BigInt(process.getuid()))
    throw Error();
  return [s.dev, s.ino, s.ctimeNs].join("/");
}

async function check(command, context) {
  const { cwd, config, server, signal, assertUnchanged, keep } = context;
  const env = { ...context.env, CODEX_HOME: config };
  const file = join(config, "config.toml");
  let stage = "Use Codex CLI 0.177.3 installed with npm.";
  try {
    for (const present of [true, false]) {
      signal.throwIfAborted();
      assertUnchanged();
      let original;
      try {
        writeFileSync(file, settings(present ? server : null), {
          mode: 0o600,
          flag: "wx",
        });
        original = stamp(file);
        if (present) {
          const [bin, ...prefix] = command;
          const version = execFileSync(bin, [...prefix, "--version"], {
            cwd,
            env,
            encoding: "utf8",
            stdio: "pipe",
            maxBuffer: 4096,
            timeout: 8000,
            killSignal: "SIGKILL",
          });
          if (version.trim() !== "codex-cli 0.177.3") throw Error();
          stage = "Codex CLI could not verify the sample tool.";
          assertUnchanged();
          if (stamp(file) !== original) keep();
        }
        await discover(command, { cwd, env, signal }, present);
      } finally {
        assertUnchanged();
        try {
          if (stamp(file) !== original) throw Error();
          unlinkSync(file);
        } catch {
          keep();
        }
      }
      stage = "Codex CLI could not verify disconnection.";
    }
  } catch {
    signal.throwIfAborted();
    throw Error(stage);
  }
}

export function checkCodex(command, cli, parent, finished) {
  return sample(cli, parent, (context) => check(command, context), finished, {
    removedConfig: "config.toml",
  });
}

// No network, Keychain, or access to the account's files except the signed CLI.
function offline(native) {
  const profile = `(version 1)
    (allow default)
    (deny network*)
    (deny file-read* file-write* (subpath (param "PRIVATE_HOME")))
    (allow file-read* (literal (param "CODEX_CLI")))
    (deny mach-lookup (global-name "com.apple.securityd"))`;
  return [
    "/usr/bin/sandbox-exec",
    "-D",
    "PRIVATE_HOME=" + userInfo().homedir,
    "-D",
    "CODEX_CLI=" + native,
    "-p",
    profile,
    native,
  ];
}

if (import.meta.main) {
  process.umask(0o077);
  try {
    if (!process.stdin.isTTY || process.argv.length !== 3)
      throw Error("Run check-codex.command in Terminal.");
    const parent = realpathSync(
      execFileSync("/usr/bin/getconf", ["DARWIN_USER_TEMP_DIR"], {
        encoding: "utf8",
      }).trim(),
    );
    const cli = join(import.meta.dirname, "engine/server/cli.ts");
    await checkCodex(offline(process.argv[2]), cli, parent);
    console.log("Codex CLI found the sample tool and disconnected.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
