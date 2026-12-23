// JSON.parse discards duplicate keys. Scan containers and quoted tokens first,
// decoding member names so that "fix" and "\u0066ix" compare equal. Leave
// all other syntax checks to the JSON parser.
export function uniqueJson(text: string, depthLimit: number): unknown {
  const stack: (Set<string> | null)[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "{" || ch === "[") {
      if (stack.length >= depthLimit)
        throw new SyntaxError("JSON nesting limit");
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
        text[i + 1] === "\r" ||
        text[i + 1] === "\n"
      )
        i++;
      if (text[i + 1] === ":") {
        const keys = stack.at(-1);
        const name: string = JSON.parse(text.slice(start, end));
        if (!keys || keys.has(name)) throw new SyntaxError("Repeated key");
        keys.add(name);
      }
    }
  }

  return JSON.parse(text);
}
