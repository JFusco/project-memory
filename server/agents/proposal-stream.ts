import { Socket } from "node:net";
import { parentPort } from "node:worker_threads";
import { serveSuggestions } from "../mcp/proposals.ts";

// Only the stream worker opens the client descriptors. Its event loop can
// observe EOF and cancellation while the host is waiting on Git or SQLite.
const channel = parentPort!;
const input = new Socket({ fd: 3, readable: true, writable: false });
const output = new Socket({ fd: 1, readable: false, writable: true });
try {
  await serveSuggestions(input, output, async (raw, signal) => {
    const cancelled = new Int32Array(new SharedArrayBuffer(4));
    const cancel = () => Atomics.store(cancelled, 0, 1);
    signal.addEventListener("abort", cancel, { once: true });
    try {
      await new Promise<void>((resolve) => {
        channel.once("message", () => resolve());
        channel.postMessage({ raw, cancelled });
      });
    } finally {
      signal.removeEventListener("abort", cancel);
    }
  });
} finally {
  input.destroy();
  output.destroy();
  channel.close();
}
