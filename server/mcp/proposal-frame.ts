import { uniqueJson } from "../privacy/json-members.ts";

function decode(bytes: Uint8Array): unknown {
  try {
    const text = new TextDecoder("utf-8", {
      fatal: true,
      ignoreBOM: true,
    }).decode(bytes);
    return uniqueJson(text, 24);
  } catch {
    return;
  }
}

// Bound retained bytes even when a sender never terminates the line.
// A damaged line is recoverable. An oversized one ends the connection.
export function proposalFrames(
  receive: (frame: unknown, received: number) => void,
) {
  const frame = Buffer.alloc(8192);
  let used = 0;
  return (chunk: Buffer) => {
    if (!Buffer.isBuffer(chunk)) throw Error();
    const received = performance.now();
    let offset = 0;
    while (offset < chunk.length) {
      const end = chunk.indexOf(10, offset);
      const length = (end < 0 ? chunk.length : end) - offset;
      if (length > frame.length - used) throw Error();
      chunk.copy(frame, used, offset, offset + length);
      used += length;
      if (end < 0) return;
      const message = decode(frame.subarray(0, used));
      frame.fill(0, 0, used);
      used = 0;
      receive(message, received);
      offset = end + 1;
    }
  };
}

type Fields = Record<string, unknown>;
export function record(v: unknown): v is Fields {
  return !!v && typeof v === "object" && !Array.isArray(v);
}
export function only(v: Fields, ...allowed: string[]) {
  return Object.keys(v).every((key) => allowed.includes(key));
}
export function requestId(v: unknown): v is string | number {
  return typeof v === "string"
    ? v.length <= 128 && v.isWellFormed()
    : Number.isSafeInteger(v);
}
