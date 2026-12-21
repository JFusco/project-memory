import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { Panel } from "./review.ts";

const windowPath = fileURLToPath(
  new URL(
    "../../../dist/Project Memory Review.app/Contents/MacOS/ProjectMemoryReview",
    import.meta.url,
  ),
);

export function macPanel(panel: Panel) {
  if (process.platform !== "darwin") throw Error();
  const response = execFileSync(windowPath, [], {
    input: JSON.stringify(panel),
    encoding: "utf8",
    timeout: 120_000,
    killSignal: "SIGKILL",
    maxBuffer: 1024,
    stdio: ["pipe", "pipe", "ignore"],
    env: { PATH: "/usr/bin:/bin" },
  }).trim();
  return choice(response);
}

function choice(response: string) {
  if (response === "cancel") return null;
  if (!/^(0|[1-9]\d?)$/.test(response)) throw Error();
  return Number(response);
}

// A pending MCP call must remain cancellable while the window is open.
export function reviewPanel(panel: Panel, signal: AbortSignal) {
  if (process.platform !== "darwin" || signal.aborted || panel.copy)
    throw Error();
  return new Promise<number | null>((resolve) => {
    const child = spawn(windowPath, [], {
      signal,
      killSignal: "SIGKILL",
      env: { PATH: "/usr/bin:/bin" },
      stdio: ["pipe", "pipe", "ignore"],
    });
    let stdout = Buffer.alloc(0);
    let failed = false;
    const stop = () => {
      failed = true;
      child.kill("SIGKILL");
    };
    const timer = setTimeout(stop, 120_000);
    child.stdout.on("data", (chunk: Buffer) => {
      if (failed) return;
      if (stdout.length + chunk.length > 1024) stop();
      else stdout = Buffer.concat([stdout, chunk]);
    });
    child.on("error", () => {
      failed = true;
    });
    child.stdout.on("error", stop);
    child.stdin.on("error", stop);
    child.on("close", (code) => {
      clearTimeout(timer);
      if (failed || code !== 0 || signal.aborted) return resolve(null);
      try {
        resolve(choice(stdout.toString("utf8").trim()));
      } catch {
        resolve(null);
      }
    });
    child.stdin.end(JSON.stringify(panel));
  });
}
