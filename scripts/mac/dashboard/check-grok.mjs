import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { realpathSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { offline, sample, stamp } from "./connection-sample.mjs";

const name = "project_memory_baseline";
const version = "grok 2.0.25 (d45bc0d81417, public 1.0.116) [unified]";

function registration(server) {
  return (
    [
      "[mcp_servers." + name + "]",
      "command = " + JSON.stringify(server.command),
      "args = " + JSON.stringify(server.args),
      "enabled = true",
      "env = { PROJECT_MEMORY_HOME = " +
        JSON.stringify(server.env.PROJECT_MEMORY_HOME) +
        " }",
    ].join("\n") + "\n"
  );
}

// Other clients' registrations can also appear in Grok's inventory.
function healthy({ sources, servers, healthy_count, failing_count }, server) {
  const loaded = sources.filter((row) => row.status.status !== "not_found");
  if (
    loaded.length !== 1 ||
    loaded[0].path !== "~/.grok/config.toml" ||
    loaded[0].status.status !== "found" ||
    loaded[0].status.server_count !== 1
  )
    return false;
  if (
    healthy_count !== 1 ||
    failing_count !== 0 ||
    !Array.isArray(servers) ||
    servers.length !== 1
  )
    return false;
  const row = servers[0];
  const expected = [
    "command found",
    "server started",
    "handshake OK",
    "1 tools discovered",
  ];
  return (
    row.name === name &&
    row.healthy === true &&
    row.transport === "stdio" &&
    row.source === "config" &&
    row.target === [server.command, ...server.args].join(" ") &&
    Array.isArray(row.checks) &&
    row.checks.length === expected.length &&
    row.checks.every(
      (item, i) => item.passed === true && item.label === expected[i],
    ) &&
    row.checks[2].detail === "protocol 2025-11-25"
  );
}

async function output([file, ...prefix], args, { cwd, env, signal }, timeout) {
  signal.throwIfAborted();
  const child = spawn(file, [...prefix, ...args], {
    cwd,
    env,
    timeout,
    killSignal: "SIGKILL",
    stdio: ["ignore", "pipe", "ignore"],
  });
  let text = "",
    size = 0,
    failed = false;
  const stop = () => {
    failed = true;
    child.kill("SIGKILL");
  };
  signal.addEventListener("abort", stop, { once: true });
  child.stdout.on("error", stop);
  child.stdout.setEncoding("utf8").on("data", (chunk) => {
    size += Buffer.byteLength(chunk);
    if (size > 65536) return stop();
    text += chunk;
  });
  try {
    const [status] = await once(child, "close");
    signal.throwIfAborted();
    if (failed || status !== 0) throw Error();
    return text.trim();
  } finally {
    signal.removeEventListener("abort", stop);
  }
}

async function check(command, context, timeout) {
  const { cwd, config, server, signal, assertUnchanged, keep } = context;
  const env = { ...context.env, GROK_HOME: config, XDG_CONFIG_HOME: config };
  const base = ["--leader-socket", join(env.TMPDIR, "g"), "mcp"];
  const run = (...args) => output(command, args, { cwd, env, signal }, timeout);
  const file = join(config, "config.toml");
  let stage = "Use Grok CLI 2.0.25 in ~/.grok/bin/grok.";
  try {
    if ((await run("--version")) !== version) throw Error();
    stage = "Grok CLI could not verify the sample tool.";
    assertUnchanged();
    let original;
    const unchanged = () => {
      assertUnchanged();
      if (stamp(file) !== original) keep();
    };
    try {
      writeFileSync(file, registration(server), { mode: 0o600, flag: "wx" });
      original = stamp(file);
      const report = await run(...base, "doctor", "--json", name);
      unchanged();
      if (!healthy(JSON.parse(report), server)) throw Error();
      const tools = await run(...base, "list-tools", name);
      if (tools !== "Tools for " + name + " (1):\n- baseline ()") throw Error();
    } finally {
      try {
        unchanged();
        unlinkSync(file);
      } catch {
        keep();
      }
    }
    stage = "Grok CLI could not verify disconnection.";
    const entries = JSON.parse(await run(...base, "list", "--json"));
    if (!Array.isArray(entries) || entries.length) throw Error();
  } catch {
    signal.throwIfAborted();
    throw Error(stage);
  }
}

export function checkGrok(command, cli, parent, finished, timeout = 20000) {
  return sample(
    cli,
    parent,
    (context) => check(command, context, timeout),
    finished,
    {
      removedConfig: "config.toml",
    },
  );
}

if (import.meta.main) {
  process.umask(0o077);
  try {
    if (!process.stdin.isTTY || process.argv.length !== 3)
      throw Error("Run check-grok.command in Terminal.");
    const parent = realpathSync(
      execFileSync("/usr/bin/getconf", ["DARWIN_USER_TEMP_DIR"], {
        encoding: "utf8",
      }).trim(),
    );
    const cli = join(import.meta.dirname, "engine/server/cli.ts");
    await checkGrok(offline(process.argv[2]), cli, parent);
    console.log("Grok CLI found the sample tool and disconnected.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
