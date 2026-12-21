import { createInterface } from "node:readline";
import type { Readable, Writable } from "node:stream";
type ReviewConnection = {
  request: (
    frame: Record<string, unknown>,
    overlapping?: boolean,
  ) => Promise<(() => unknown) | undefined>;
  close: () => void;
  abort?: (frame?: Record<string, unknown>) => void;
  complete?: (id: string | number) => void;
};

export function serveResume(
  input: Readable,
  output: Writable,
  connection: ReviewConnection,
) {
  const abort = connection.abort ?? connection.close;
  let connected = true;
  let pendingTools = 0;
  const outstanding = new Set<string | number>();
  function disconnect() {
    connected = false;
    connection.close();
  }
  // Keep waiting replies out of the stream buffer. Once handed to write(),
  // bytes cannot be withdrawn. Continue reading cancellations in the meantime.
  let writes = Promise.resolve();
  function send(render: () => unknown, release?: () => void) {
    writes = writes
      .then(
        () =>
          new Promise<void>((done) => {
            if (
              !connected ||
              output.destroyed ||
              output.writableEnded ||
              input.destroyed ||
              input.readableEnded
            ) {
              disconnect();
              done();
              return;
            }
            output.write(JSON.stringify(render()) + "\n", (error) => {
              if (error) disconnect();
              release?.();
              done();
            });
          }),
      )
      .catch(disconnect);
  }
  output.on("error", disconnect);
  output.on("close", disconnect);
  input.on("close", disconnect);
  input.on("end", disconnect);
  const lines = createInterface({ input });
  lines.on("error", disconnect);
  lines.on("line", (line) => {
    if (!connected) return;
    try {
      if (Buffer.byteLength(line) > 32768) throw Error();
      const message = JSON.parse(line);
      if (
        !message ||
        typeof message !== "object" ||
        Array.isArray(message) ||
        typeof message.method !== "string" ||
        !message.method.trim()
      )
        throw Error();
      // Several frames can arrive in one read. Reserve even a discovery ID
      // until its reply has been written, before dispatching the next frame.
      const id: unknown = message.id;
      if (id !== undefined) {
        if (typeof id !== "string" && typeof id !== "number") throw Error();
        if (outstanding.has(id)) {
          abort(message);
          return;
        }
        outstanding.add(id);
      }
      // Discovery and cancellation may overlap. The picker must wait until
      // the preceding tool's number has actually been written to this pipe.
      const tool = message.method === "tools/call";
      const overlapping = tool && pendingTools > 0;
      if (overlapping) abort();
      if (tool) pendingTools++;
      function release() {
        if (tool) pendingTools--;
        if (typeof id === "string" || typeof id === "number") {
          outstanding.delete(id);
          if (tool) connection.complete?.(id);
        }
      }
      // Continue reading cancellation frames while the user decides.
      connection
        .request(message, overlapping)
        .then((reply) => {
          if (connected && reply) send(reply, release);
          else release();
        })
        .catch(disconnect);
    } catch {
      abort();
      send(() => ({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Invalid input" },
      }));
    }
  });
  lines.on("close", disconnect);
}
