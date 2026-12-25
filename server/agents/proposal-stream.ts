import { fstatSync, writeSync } from "node:fs";
import { Socket } from "node:net";
import { parentPort, workerData } from "node:worker_threads";
import { draftWorkspace } from "./codex/draft-workspace.ts";
import { serveSuggestions } from "../mcp/proposals.ts";

// Only the stream worker opens the client descriptors. Its event loop can
// observe EOF and cancellation while the host is waiting on Git or SQLite.
const channel = parentPort!;
const input = new Socket({ fd: 3, readable: true, writable: false });
const output = new Socket({ fd: 1, readable: false, writable: true });
const recallOnly = workerData === true;
const desktop = workerData === "desktop";
const timed = desktop || recallOnly;
const confirmation = workerData === "grok-confirm";
let retired = false;

// A timed-out call releases its MCP request, but the synchronous host
// still owns its acknowledgement. Dispatch the next call only after that
// message has been consumed. The MCP queue admits one waiting call at a time.
let acknowledge: ((hit: unknown) => void) | undefined;
let waiting: (() => void) | undefined;
channel.on("message", (hit) => {
  const previous = acknowledge;
  acknowledge = undefined;
  previous?.(hit);
  const next = waiting;
  waiting = undefined;
  next?.();
});

async function execute(raw: unknown, signal: AbortSignal, until?: number) {
  if (retired || signal.aborted || (timed && !Number.isFinite(until)))
    return false;
  const deadline = timed ? until! : Infinity;
  const cancelled = new Int32Array(new SharedArrayBuffer(4));
  const result = Promise.withResolvers<boolean>();
  function cancel() {
    if (Atomics.exchange(cancelled, 0, 1)) return;
    if (confirmation && !retired) {
      retired = true;
      // Wake the native preview even while the host is in a blocking read.
      // The shared cancellation flag remains authoritative for the write.
      try {
        if (fstatSync(4).isFIFO()) writeSync(4, Buffer.of(1));
      } catch {
        // The native receiver may already be gone.
      }
    }
    // A legacy CLI writer still waits for the host to finish a reserved submission.
    if (timed) result.resolve(false);
  }
  function dispatch() {
    if (signal.aborted || performance.now() >= deadline) return cancel();
    acknowledge = (hit) => {
      if (timed && Atomics.load(cancelled, 0)) return;
      if (performance.now() >= deadline) return cancel();
      result.resolve(hit === true && !signal.aborted);
    };
    if (recallOnly) channel.postMessage({ cancelled, until });
    else if (desktop) channel.postMessage({ raw, cancelled, until });
    else channel.postMessage({ raw, cancelled });
  }

  signal.addEventListener("abort", cancel, { once: true });
  const timer = timed
    ? setTimeout(cancel, Math.ceil(deadline - performance.now()))
    : undefined;
  try {
    if (acknowledge) waiting = dispatch;
    else dispatch();
    return await result.promise;
  } finally {
    if (waiting === dispatch) waiting = undefined;
    clearTimeout(timer);
    signal.removeEventListener("abort", cancel);
  }
}

try {
  await serveSuggestions(
    input,
    output,
    execute,
    desktop ? draftWorkspace : confirmation ? "confirm" : recallOnly,
  );
} finally {
  input.destroy();
  output.destroy();
  channel.close();
}
