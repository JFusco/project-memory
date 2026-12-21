import { identity } from "../../projects/identity.ts";
import { reviewPanel } from "../ask/mac.ts";
import { desktopHost } from "./desktop-host.ts";
import { resumeSaved } from "./resume-saved.ts";
import { serveResume } from "./resume-stdio.ts";

export function desktopResume(home: string, cwd: string) {
  const pid = process.ppid;
  const present = () => process.ppid === pid && desktopHost(pid);
  if (
    process.platform !== "darwin" ||
    process.stdin.isTTY ||
    process.stdout.isTTY ||
    !present()
  )
    throw Error();
  const repo = identity(cwd);
  if (repo.root !== cwd) throw Error();
  serveResume(
    process.stdin,
    process.stdout,
    resumeSaved(home, repo, reviewPanel, present),
  );
}
