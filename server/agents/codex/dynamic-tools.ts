import { learningTools } from "../../mcp/lessons.ts";
import { respond } from "../../mcp/serve.ts";
import { record, validTurn } from "./pilot.ts";

const names = new Set([
  "list_tasks",
  "choose_task",
  "autosave",
  "close_memory",
  "report_lesson",
  "recall_lessons",
]);

// Definitions only. Authorize the actual connection separately after thread/start.
export function registration() {
  const init = respond(
    { id: 0, method: "initialize", params: { protocolVersion: "2025-11-25" } },
    () => {
      throw Error();
    },
    learningTools,
  );
  if (
    !init ||
    !("result" in init) ||
    !("instructions" in init.result) ||
    !init.result.instructions ||
    learningTools.length !== names.size ||
    ![...names].every((name) => learningTools.some((t) => t.name === name))
  )
    throw Error("Unexpected tool contract");
  return {
    developerInstructions: init.result.instructions,
    dynamicTools: structuredClone(learningTools).map((tool) => ({
      type: "function" as const,
      ...tool,
    })),
  };
}

const refusal = () => ({ success: false, contentItems: [] });

// One router per exclusive pipe. The supervisor dispatches only whole
// item/tool/call lines here. A framing error retires the whole connection.
export function dynamicTools() {
  const requests = new Set<unknown>(),
    calls = new Set<string>();
  return (
    line: string,
    thread: string,
    turn: string,
    send: (message: Record<string, unknown>) => unknown,
  ) => {
    if (Buffer.byteLength(line) > 16384 || requests.size >= 4096)
      throw Error("Invalid frame");
    const frame = record(JSON.parse(line));
    const id = frame?.id;
    const params = record(frame?.params);
    const call = params?.callId;
    const tool = params?.tool;
    const args = record(params?.arguments);
    if (
      !frame ||
      frame.method !== "item/tool/call" ||
      ("jsonrpc" in frame && frame.jsonrpc !== "2.0") ||
      "error" in frame ||
      "result" in frame ||
      !(Number.isSafeInteger(id) || validTurn(id)) ||
      requests.has(id) ||
      !validTurn(call) ||
      calls.has(call) ||
      params?.threadId !== thread ||
      params.turnId !== turn ||
      params.namespace !== null ||
      typeof tool !== "string" ||
      !names.has(tool) ||
      !args
    )
      throw Error("Unexpected tool call");
    requests.add(id);
    calls.add(call);
    const message = {
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: { name: tool, arguments: args },
    };
    if (Buffer.byteLength(JSON.stringify(message)) > 8192)
      return { id, result: refusal() };
    const reply = record(send(message));
    const result = record(reply?.result);
    const content = result?.content;
    if (
      !reply ||
      reply.id !== id ||
      "error" in reply ||
      (result?.isError !== undefined && result.isError !== false) ||
      !Array.isArray(content) ||
      content.length !== 1 ||
      record(content[0])?.type !== "text" ||
      typeof content[0].text !== "string"
    )
      return { id, result: refusal() };
    return {
      id,
      result: {
        success: true,
        contentItems: [{ type: "inputText", text: content[0].text }],
      },
    };
  };
}
