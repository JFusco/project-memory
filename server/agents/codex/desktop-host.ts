import { execFileSync } from "node:child_process";

const bundle = "/Applications/ChatGPT.app/Contents/";
const server = bundle + "Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex";
const helper =
  /^Frameworks\/Codex Framework\.framework\/Versions\/[0-9.]+\/Helpers\/Codex \(Aperitif\)\.app\/Contents\/MacOS\/Codex \(Aperitif\)$/;

function parent(pid: number) {
  const row = execFileSync(
    "/bin/ps",
    ["-ww", "-p", String(pid), "-o", "ppid=,comm="],
    {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 1000,
      env: { PATH: "/usr/bin:/bin" },
    },
  );
  const match = /^\s*(\d+) +([^\r\n]+)\n?$/.exec(row);
  if (!match) throw Error();
  return { parent: Number(match[1]), path: match[2] };
}

// A local mix-up guard using command paths reported by ps (comm).
// These launcher-supplied names (argv[0]) cannot prove process or chat identity.
export function desktopHost(pid: number, inspect = parent) {
  try {
    if (pid <= 1) return false;
    const host = inspect(pid);
    if (host.path !== server) return false;
    const app = inspect(host.parent);
    return (
      app.path.startsWith(bundle) &&
      helper.test(app.path.slice(bundle.length)) &&
      inspect(app.parent).path === bundle + "MacOS/ChatGPT"
    );
  } catch {
    return false;
  }
}
