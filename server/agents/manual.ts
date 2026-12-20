import { randomInt } from "node:crypto";
import { readSync, statSync, writeSync } from "node:fs";
import { isatty } from "node:tty";
import { serve } from "../mcp/serve.ts";
import { manualTools } from "../mcp/tools.ts";
import { defaultHome, storage } from "../privacy/storage.ts";
import { manualSession } from "../sessions/manual.ts";

// The human operator controls this terminal. MCP uses separate pipes for
// JSON-RPC. Never read approval from the client or a command-line argument.
export async function manual(home: string, cwd: string, mcp: boolean) {
  const input = mcp ? 3 : 0,
    output = mcp ? 3 : 1;
  if (!isatty(input) || !isatty(output) || (mcp && (isatty(0) || isatty(1))))
    throw Error();
  const isolated = storage(home);
  try {
    const original = statSync(defaultHome(), { bigint: true });
    const candidate = statSync(isolated, { bigint: true });
    if (original.dev === candidate.dev && original.ino === candidate.ino)
      throw Error("Default home");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  function ask(prompt: string) {
    writeSync(output, prompt + "\n");
    const line = Buffer.alloc(8192);
    for (let i = 0; i < line.length; i++) {
      if (readSync(input, line, i, 1, null) !== 1) throw Error();
      if (line[i] === 10) return line.toString("utf8", 0, i);
    }
    throw Error();
  }
  const key = ask("Enter this isolated checkout's manual session key");
  const call = manualSession(isolated, cwd, key, (task, action, content) => {
    const code = randomInt(100000, 1000000).toString();
    return (
      ask(
        "Manual " +
          action +
          " for " +
          task +
          "\n" +
          content +
          "\nApprove by typing " +
          code,
      ) === code
    );
  });
  if (mcp) return serve(call, manualTools);
  for (;;) {
    const line = ask("Enter resume, save followed by JSON, or exit");
    if (line === "exit") return;
    try {
      if (line !== "resume" && !line.startsWith("save ")) throw Error();
      const value =
        line === "resume"
          ? call("resume", {})
          : call("save", JSON.parse(line.slice(5)));
      writeSync(output, JSON.stringify(value) + "\n");
    } catch {
      writeSync(output, "Unavailable. Resume and check before saving.\n");
    }
  }
}
