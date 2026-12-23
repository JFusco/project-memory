// JSON.parse discards duplicate keys. Scan containers and quoted tokens first,
// decoding member names so that "fix" and "\u0066ix" compare equal. Leave
// all other syntax checks to the JSON parser.
function decode(bytes: Uint8Array): unknown {
  try {
    const text = new TextDecoder("utf-8", {
      fatal: true,
      ignoreBOM: true,
    }).decode(bytes);
    const stack: (Set<string> | null)[] = [];
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === "{" || ch === "[") {
        if (stack.length >= 24) return;
        stack.push(ch === "{" ? new Set() : null);
      } else if (ch === "}" || ch === "]") {
        stack.pop();
      } else if (ch === '"') {
        const start = i;
        while (++i < text.length && text[i] !== '"') if (text[i] === "\\") i++;
        const end = i + 1;
        while (
          text[i + 1] === " " ||
          text[i + 1] === "\t" ||
          text[i + 1] === "\r"
        )
          i++;
        if (text[i + 1] === ":") {
          const keys = stack.at(-1);
          const name: string = JSON.parse(text.slice(start, end));
          if (!keys || keys.has(name)) return;
          keys.add(name);
        }
      }
    }
    return JSON.parse(text);
  } catch {
    return;
  }
}

// Bound retained bytes even when a sender never terminates the line.
// A damaged line is recoverable. An oversized one ends the connection.
export function proposalFrames(receive: (frame: unknown) => void) {
  const frame = Buffer.alloc(8192);
  let used = 0;
  return (chunk: Buffer) => {
    if (!Buffer.isBuffer(chunk)) throw Error();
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
      receive(message);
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
