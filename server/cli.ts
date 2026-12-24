import { lessonCommand } from "./agents/lesson-command.ts";
import { isProposal, proposalCommand } from "./agents/proposal-command.ts";
import { dashboard } from "./viewer/dashboard.ts";
import { isolatedHome } from "./privacy/isolated.ts";
import { desktopReview } from "./agents/codex/desktop-resume.ts";
import { ask } from "./agents/ask/review.ts";
import { macPanel } from "./agents/ask/mac.ts";
import { manual } from "./agents/manual.ts";
import { approve, clear } from "./baseline/approve.ts";
import { readBaseline } from "./baseline/read.ts";
import { terminal, terminalBaseline } from "./agents/grok/terminal.ts";
import { trial } from "./brain/trial.ts";
import { identity } from "./projects/identity.ts";
import { configure, disable } from "./projects/configure.ts";
import { defaultHome } from "./privacy/storage.ts";
import { access, policy } from "./store/access.ts";
import { bind, session } from "./sessions/bind.ts";
import { operate } from "./sessions/operate.ts";
import { serve } from "./mcp/serve.ts";
import { hook } from "./agents/hook.ts";
import * as settings from "./agents/configuration.ts";
import { serveViewer } from "./viewer/serve.ts";
process.umask(0o077);
const [action, key, arg, native, mode, extra] = process.argv.slice(2);
const cwd = process.cwd();
const home = process.env.PROJECT_MEMORY_HOME || defaultHome();
const isHook = action === "hook" || action === "auto-hook";
async function read() {
  let text = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) {
    text += chunk;
    if (Buffer.byteLength(text) > (isHook ? 8388608 : 65536)) throw Error();
  }
  return JSON.parse(text || "{}");
}
async function run() {
  if (isProposal(action)) {
    if (process.argv.length !== 3 || process.platform !== "darwin")
      throw Error();
    await proposalCommand(action);
    return;
  }
  if (action === "lesson-review") {
    if (process.argv.length !== 3 || process.platform !== "darwin")
      throw Error();
    process.env.PATH = "/usr/bin:/bin";
    await lessonCommand();
    return;
  }
  if (action === "dashboard") {
    let input: unknown;
    try {
      if (process.argv.length === 3) input = await read();
    } catch {
      /* A malformed request gets the same closed refusal. */
    }
    process.stdout.write(JSON.stringify(dashboard(input)));
    return;
  }
  if (action === "desktop-resume" || action === "desktop-save") {
    if (
      key !== "--isolated" ||
      process.argv.length !== 4 ||
      !process.env.PROJECT_MEMORY_HOME
    )
      throw Error();
    return desktopReview(home, cwd, action);
  }
  if (action === "ask") {
    if (
      process.platform !== "darwin" ||
      !process.env.PROJECT_MEMORY_HOME ||
      key !== "--isolated" ||
      (process.argv.length !== 4 &&
        !(arg === "save" && process.argv.length === 5))
    )
      throw Error();
    return ask(
      isolatedHome(home),
      identity(cwd),
      macPanel,
      arg === "save" ? await read() : undefined,
    );
  }
  if (action === "handoff" || action === "handoff-mcp") {
    if (
      key !== "--isolated" ||
      process.argv.length !== 4 ||
      !process.env.PROJECT_MEMORY_HOME
    )
      throw Error();
    return manual(home, cwd, action === "handoff-mcp");
  }
  if (action === "trial") return trial(await read());
  if (action === "viewer") {
    await serveViewer(home);
    return;
  }
  if (isHook) {
    if (action === "auto-hook" && !key) return;
    const context = hook(
      home,
      cwd,
      key,
      arg,
      await read(),
      action === "auto-hook" ? key : undefined,
      process.argv.length === 6 ? native : undefined,
    );
    if (context) console.log(JSON.stringify(context));
    return;
  }
  if (action === "baseline-mcp") {
    await serve(terminalBaseline(home, cwd, key, terminal), true);
    return;
  }
  const call = (op: string, data: Record<string, unknown>) => {
    if (op === "baseline" && process.env.PROJECT_MEMORY_PAUSED) return;
    const repo = identity(cwd);
    return access(home, repo.project, (s) => operate(s, repo, key, op, data));
  };
  if (action === "mcp") {
    await serve(call);
    return;
  }
  const repo = identity(cwd);
  if (action === "baseline-config") {
    process.stdout.write(settings.baselineConfig(repo.tree));
    return;
  }
  if (action === "baseline") {
    if (mode || extra) throw Error();
    const rows = key === "approve" ? await read() : undefined;
    return access(home, repo.project, (s) => {
      if (key === "approve" && arg && !native)
        return approve(s, repo, arg, rows);
      if (arg || native) throw Error();
      if (key === "show") return readBaseline(s, repo);
      if (key === "clear") return clear(s, repo);
      throw Error();
    });
  }
  if (action === "auto-settings") {
    const flags = process.argv.slice(4);
    return settings.autoSettings(key, repo.tree, flags, home, repo.project);
  }
  if (action === "enable") {
    if (arg || (key && key !== "--filtered-events")) throw Error();
    return configure(home, repo, key === "--filtered-events");
  }
  if (action === "disable") return access(home, repo.project, disable);
  if (action === "status") return access(home, repo.project, policy);
  if (action === "bind")
    return access(home, repo.project, (s) =>
      bind(s, repo, key, arg, native, mode),
    );
  if (action === "config")
    return access(home, repo.project, (s) =>
      settings.configuration(session(s, repo, key).agent, key),
    );
  if (action === "observe" || extra || mode || native) throw Error();
  if (action === "checkpoint" || action === "correct")
    return call(action, await read());
  return call(action, action === "history" ? { query: arg } : { id: arg });
}
try {
  const result = await run();
  if (result !== undefined) console.log(JSON.stringify(result, null, 2));
} catch {
  if (!isHook) {
    console.error(
      "Project Memory unavailable. Check project, policy, session and input.",
    );
    process.exitCode = 1;
  }
}
