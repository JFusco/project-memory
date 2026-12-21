import { spawn } from "node:child_process";

const name = "project_memory_baseline";

// An enabled registration can still have an empty tool list.
function matches(result, present) {
  if (result.nextCursor !== null || !Array.isArray(result.data)) return false;
  if (!present) return result.data.length === 0;
  if (result.data.length !== 1) return false;
  const server = result.data[0];
  return (
    server.name === name &&
    [server.resources, server.resourceTemplates].every(
      (rows) => Array.isArray(rows) && rows.length === 0,
    ) &&
    Object.keys(server.tools).length === 1 &&
    server.tools.baseline?.name === "baseline"
  );
}

// Only initialize and inspect the inventory. Never start a thread or a model.
export function discover(
  [file, ...args],
  { cwd, env, signal },
  present,
  timeout = 15000,
) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const child = spawn(file, [...args, "app-server", "--stdio"], {
      cwd,
      env,
      stdio: ["pipe", "pipe", "ignore"],
    });
    let step = 1,
      bytes = 0,
      pending = "",
      failed = false;
    function stop() {
      failed = true;
      child.kill("SIGKILL");
    }
    const timer = setTimeout(stop, timeout);
    signal.addEventListener("abort", stop, { once: true });
    child.once("error", stop);
    child.stdin.on("error", stop);
    child.stdout.on("error", stop);
    child.once("close", (code) => {
      clearTimeout(timer);
      signal.removeEventListener("abort", stop);
      if (signal.aborted) reject(signal.reason);
      else if (!failed && code === 0 && step === 3 && !pending) resolve();
      else reject(Error("Codex CLI returned an incomplete check."));
    });
    function send(frame) {
      child.stdin.write(JSON.stringify(frame) + "\n");
    }
    function receive(frame) {
      if (!("id" in frame) && typeof frame.method === "string") return;
      if (frame.id !== step || "error" in frame || "method" in frame)
        throw Error();
      if (step === 1 && frame.result.codexHome === env.CODEX_HOME) {
        step++;
        send({ method: "initialized", params: {} });
        send({
          id: step,
          method: "mcpServerStatus/list",
          params: { serverName: name, detail: "full" },
        });
      } else if (step === 2 && matches(frame.result, present)) {
        step++;
        child.stdin.end();
      } else throw Error();
    }
    child.stdout.setEncoding("utf8").on("data", (chunk) => {
      if (failed) return;
      bytes += Buffer.byteLength(chunk);
      if (bytes > 65536) return stop();
      const lines = (pending + chunk).split("\n");
      pending = lines.pop();
      try {
        for (const line of lines) receive(JSON.parse(line));
      } catch {
        stop();
      }
    });
    send({
      id: step,
      method: "initialize",
      params: {
        clientInfo: { name: "project_memory_sample", version: "1.0.0" },
      },
    });
  });
}
