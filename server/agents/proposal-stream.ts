import { Socket } from "node:net";
import { parentPort, workerData } from "node:worker_threads";
import { serveSuggestions } from "../mcp/proposals.ts";

// Only the stream worker opens the client descriptors. Its event loop can
// observe EOF and cancellation while the host is waiting on Git or SQLite.
const channel = parentPort!;
const input = new Socket({ fd: 3, readable: true, writable: false });
const output = new Socket({ fd: 1, readable: false, writable: true });
const recallOnly = workerData === true;

// A timed-out recall releases its MCP request, but the synchronous host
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
  if (signal.aborted || (recallOnly && !Number.isFinite(until))) return false;
  const deadline = recallOnly ? until! : Infinity;
  const cancelled = new Int32Array(new SharedArrayBuffer(4));
  const result = Promise.withResolvers<boolean>();
  function cancel() {
    if (Atomics.exchange(cancelled, 0, 1)) return;
    // A writer still waits for the host to finish a reserved submission.
    if (recallOnly) result.resolve(false);
  }
  function dispatch() {
    if (signal.aborted || performance.now() >= deadline) return cancel();
    acknowledge = (hit) => {
      if (recallOnly && Atomics.load(cancelled, 0)) return;
      if (performance.now() >= deadline) return cancel();
      result.resolve(hit === true && !signal.aborted);
    };
    channel.postMessage(recallOnly ? { cancelled, until } : { raw, cancelled });
  }

  signal.addEventListener("abort", cancel, { once: true });
  const timer = recallOnly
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
  await serveSuggestions(input, output, execute, recallOnly);
} finally {
  input.destroy();
  output.destroy();
  channel.close();
}
