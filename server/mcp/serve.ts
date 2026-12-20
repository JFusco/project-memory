import {
  learningTools,
  lessonMessage,
  learningInstructions,
} from "./lessons.ts";
import { createInterface } from "node:readline";
import { chatTools, tools } from "./tools.ts";
import { fields } from "../privacy/filter.ts";
const chatInstructions =
  "Project Memory is enabled for this chat. Follow the Project Memory rule from AGENTS.md. At the first substantive request call list_tasks before answering, including for new work. Do not call it at startup or for greetings.";

export function respond(
  message: Record<string, unknown>,
  call: (name: string, input: Record<string, unknown>) => unknown,
  restricted: boolean | typeof tools | typeof learningTools = false,
) {
  const available = Array.isArray(restricted)
    ? restricted
    : restricted
      ? tools.filter((t) => t.name === "baseline")
      : tools;
  const { id, method } = message;
  if (id === undefined) return;
  const base = { jsonrpc: "2.0", id };
  const params = message.params as Record<string, unknown>;
  try {
    if (method === "initialize") {
      const versions = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
      const v = String(params.protocolVersion);
      let instructions: unknown;
      try {
        if (available === chatTools) instructions = chatInstructions;
        else if (available === learningTools)
          instructions = chatInstructions + " " + learningInstructions;
        else if (available.some((t) => t.name === "baseline"))
          instructions = call("baseline", {});
      } catch {
        /* No valid active binding or available baseline. */
      }
      return {
        ...base,
        result: {
          ...(typeof instructions === "string" ? { instructions } : {}),
          protocolVersion: versions.includes(v) ? v : versions[0],
          serverInfo: { name: "project-memory", version: "0.1.0" },
          capabilities: { tools: {} },
        },
      };
    }
    if (method === "ping") return { ...base, result: {} };
    if (method === "tools/list")
      return { ...base, result: { tools: available } };
    if (method === "tools/call") {
      const tool = available.find((t) => t.name === params.name);
      if (!tool) throw Error();
      if (
        available === learningTools &&
        (tool.name === "report_lesson" || tool.name === "recall_lessons")
      ) {
        const text = JSON.stringify(
          lessonMessage(tool.name, params.arguments, call),
        );
        return { ...base, result: { content: [{ type: "text", text }] } };
      }
      const input = fields(
        params.arguments ?? {},
        Object.keys(tool.inputSchema.properties),
      );
      if (
        Object.values(input).some((x) => typeof x !== "string") ||
        tool.inputSchema.required.some((k) => !(k in input))
      )
        throw Error();
      const value = call(tool.name, input);
      const text = JSON.stringify(value ?? null);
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
export async function serve(
  call: Parameters<typeof respond>[1],
  restricted: boolean | typeof tools | typeof learningTools = false,
) {
  for await (const line of createInterface({ input: process.stdin })) {
    try {
      if (Buffer.byteLength(line) > 8192) throw Error();
      const out = respond(JSON.parse(line), call, restricted);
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
