import { createInterface } from "node:readline";
import type { Readable, Writable } from "node:stream";
import type { resumeRequest } from "./resume-request.ts";

export function serveResume(
  input: Readable,
  output: Writable,
  connection: ReturnType<typeof resumeRequest>,
) {
  let connected = true;
  let toolPending = false;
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
      if (!message || typeof message !== "object" || Array.isArray(message))
        throw Error();
      // Several frames can arrive in one read. Reserve even a discovery ID
      // until its reply has been written, before dispatching the next frame.
      const id: unknown = message.id;
      if (id !== undefined) {
        if (typeof id !== "string" && typeof id !== "number") throw Error();
        if (outstanding.has(id)) {
          connection.close();
          return;
        }
        outstanding.add(id);
      }
      // Discovery and cancellation may overlap. The picker must wait until
      // the preceding tool's number has actually been written to this pipe.
      const tool = message.method === "tools/call";
      if (tool) {
        if (toolPending) connection.close();
        toolPending = true;
      }
      function release() {
        if (tool) toolPending = false;
        if (typeof id === "string" || typeof id === "number")
          outstanding.delete(id);
      }
      // Continue reading cancellation frames while the user decides.
      connection
        .request(message)
        .then((reply) => {
          if (connected && reply) send(reply, release);
          else release();
        })
        .catch(disconnect);
    } catch {
      connection.close();
      send(() => ({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Invalid input" },
      }));
    }
  });
  lines.on("close", disconnect);
}
