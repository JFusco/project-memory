import { identity } from "../../projects/identity.ts";
import { reviewPanel } from "../ask/mac.ts";
import { desktopHost } from "./desktop-host.ts";
import { progress } from "./progress.ts";
import { saveRequest } from "./save-request.ts";
import { resumeSaved } from "./resume-saved.ts";
import { serveResume } from "./resume-stdio.ts";

type Action = "desktop-resume" | "desktop-save" | "desktop-progress";
export function isReview(action: string): action is Action {
  return (
    action === "desktop-resume" ||
    action === "desktop-save" ||
    action === "desktop-progress"
  );
}
export function desktopReview(home: string, cwd: string, action: Action) {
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
  const connect =
    action === "desktop-progress"
      ? progress
      : action === "desktop-save"
        ? saveRequest
        : resumeSaved;
  serveResume(
    process.stdin,
    process.stdout,
    connect(home, repo, reviewPanel, present),
  );
}
