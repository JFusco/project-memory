import { identity } from "../../projects/identity.ts";
import { reviewPanel } from "../ask/mac.ts";
import { desktopHost } from "./desktop-host.ts";
import { saveRequest } from "./save-request.ts";
import { resumeSaved } from "./resume-saved.ts";
import { serveResume } from "./resume-stdio.ts";

export function desktopReview(
  home: string,
  cwd: string,
  action: "desktop-resume" | "desktop-save",
) {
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
  const connect = action === "desktop-save" ? saveRequest : resumeSaved;
  serveResume(
    process.stdin,
    process.stdout,
    connect(home, repo, reviewPanel, present),
  );
}
