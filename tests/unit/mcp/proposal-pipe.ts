import assert from "node:assert/strict";
import { PassThrough, Writable } from "node:stream";
import { setImmediate } from "node:timers/promises";
import type { TestContext } from "node:test";
import { serveSuggestions } from "../../../server/mcp/proposals.ts";

export const meta = {
  "io.modelcontextprotocol/protocolVersion": "2026-07-28",
  "io.modelcontextprotocol/clientCapabilities": {},
};
export const draft = {
  operation: "test",
  symptom: "incomplete-result",
  problem: "The runner omitted nested tests",
  fix: "Matched test files at every depth",
  check: "Compared discovery against the complete inventory",
};
export function request(
  id: unknown,
  method: string,
  params: unknown = { _meta: meta },
) {
  return { jsonrpc: "2.0", id, method, params };
}
export function call(id: unknown, args: unknown = draft) {
  return request(id, "tools/call", {
    name: "suggest_lesson",
    arguments: args,
    _meta: meta,
  });
}
export function wire(message: unknown) {
  return JSON.stringify(message) + "\n";
}

export function pipe(
  t: TestContext,
  submit: (
    raw: unknown,
    signal: AbortSignal,
    until?: number,
  ) => Promise<void | boolean> = async () => {},
  deliver: (send: () => void) => void = (send) => send(),
  mode: Parameters<typeof serveSuggestions>[3] = false,
) {
  const input = new PassThrough();
  const replies: string[] = [];
  const submitted: unknown[] = [];
  const output = new Writable({
    write(chunk, _encoding, done) {
      const text = chunk.toString();
      replies.push(text);
      deliver(done);
    },
  });
  const finished = serveSuggestions(
    input,
    output,
    async (raw, signal, until) => {
      submitted.push(raw);
      return submit(raw, signal, until);
    },
    mode,
  );
  t.after(async () => {
    input.end();
    await finished;
    output.destroy();
  });
  async function ask(message: unknown) {
    const start = replies.length;
    input.write(wire(message));
    await setImmediate();
    assert.equal(replies.length, start + 1);
    const text = replies[start];
    assert.equal(text.split("\n").length, 2);
    assert.ok(Buffer.byteLength(text) < 8192);
    return JSON.parse(text);
  }
  return { input, output, ask, finished, submitted, replies };
}
