import { createInterface } from "node:readline";
import { tools } from "./tools.ts";
import { fields } from "../privacy/filter.ts";
export function respond(
  message: Record<string, unknown>,
  call: (name: string, input: Record<string, unknown>) => unknown,
) {
  const { id, method } = message;
  if (id === undefined) return;
  const base = { jsonrpc: "2.0", id };
  const params = message.params as Record<string, unknown>;
  try {
    if (method === "initialize") {
      const versions = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
      const v = String(params.protocolVersion);
      return {
        ...base,
        result: {
          protocolVersion: versions.includes(v) ? v : versions[0],
          serverInfo: { name: "project-memory", version: "0.1.0" },
          capabilities: { tools: {} },
        },
      };
    }
    if (method === "ping") return { ...base, result: {} };
    if (method === "tools/list") return { ...base, result: { tools } };
    if (method === "tools/call") {
      const tool = tools.find((t) => t.name === params.name);
      if (!tool) throw Error();
      const input = fields(
        params.arguments ?? {},
        Object.keys(tool.inputSchema.properties),
      );
      if (
        Object.values(input).some((x) => typeof x !== "string") ||
        tool.inputSchema.required.some((k) => !(k in input))
      )
        throw Error();
      const text = JSON.stringify(call(tool.name, input));
      return { ...base, result: { content: [{ type: "text", text }] } };
    }
    return { ...base, error: { code: -32601, message: "Unknown method" } };
  } catch {
    return {
      ...base,
      error: { code: -32602, message: "Unavailable or invalid task operation" },
    };
  }
}
export async function serve(call: Parameters<typeof respond>[1]) {
  for await (const line of createInterface({ input: process.stdin })) {
    try {
      if (Buffer.byteLength(line) > 8192) throw Error();
      const out = respond(JSON.parse(line), call);
      if (out) console.log(JSON.stringify(out));
    } catch {
      console.log(
        JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Invalid input" },
        }),
      );
    }
  }
}
