import { createInterface } from "node:readline";
import { pickExample } from "../../server/agents/ask/mac.ts";
import { resumeDemo } from "../../server/agents/codex/resume-demo.ts";

// Separate opt-in demo, never part of the normal task or lesson tool catalog.
if (process.argv.length !== 3 || process.argv[2] !== "--synthetic")
  throw Error("Only --synthetic is supported");
const demo = resumeDemo(process.cwd(), pickExample);
let connected = true;
function disconnect() {
  connected = false;
  demo.close();
}
process.stdout.on("error", disconnect);
process.stdin.on("end", disconnect);
const lines = createInterface({ input: process.stdin });
lines.on("line", (line) => {
  if (!connected) return;
  try {
    if (Buffer.byteLength(line) > 32768) throw Error();
    const message = JSON.parse(line);
    if (!message || typeof message !== "object" || Array.isArray(message))
      throw Error();
    // Continue reading cancellation frames while the user decides.
    demo
      .request(message)
      .then((reply) => {
        if (connected && reply)
          process.stdout.write(JSON.stringify(reply) + "\n");
      })
      .catch(disconnect);
  } catch {
    demo.close();
    process.stdout.write(
      JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Invalid input" },
      }) + "\n",
    );
  }
});
lines.on("close", disconnect);
