import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { realpathSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const hash = (s) => createHash("sha256").update(s).digest("hex");

// Seal only disposable identities into the copy. The production app has
// neither a test entry point nor a switch to select an arbitrary directory.
export function signDriver(app, args) {
  const info = join(app, "Contents/Info.plist");
  function set(key, value) {
    execFileSync("/usr/bin/plutil", ["-replace", key, "-string", value, info]);
  }
  set("ProjectMemoryBuildPathSHA256", hash(realpathSync.native(app)));
  const ids = [0, 1, 2, 3, 4, 6].map((index) => {
    const path = realpathSync.native(args[index]);
    const stat = statSync(path, { bigint: true });
    if (!stat.isDirectory()) throw Error("Missing test root");
    return hash([path, stat.dev, stat.ino].join("\n"));
  });
  set("DisposableLessonRoots", ids.join(","));
  // The driver's private directory is fixed before signing. The shipping
  // bundle retains its installed-path check and takes no path argument.
  const locator = join(
    args[0],
    "Resources/engine/server/agents/approval-directory.ts",
  );
  const directory = realpathSync.native(join(args[1], "Approvals"));
  unlinkSync(locator);
  writeFileSync(
    locator,
    "export const approvalDirectory=()=>" + JSON.stringify(directory) + ";\n",
    { flag: "wx" },
  );
  execFileSync("codesign", ["--force", "--sign", "-", app], { timeout: 60000 });
  execFileSync("codesign", ["--verify", "--strict", "--deep", app], {
    timeout: 60000,
  });
  const probe = join(app, "Contents/MacOS/ProjectMemory");
  for (const index of [0, 3, 4]) {
    const changed = args.slice();
    changed[index] = args[2];
    const attempt = spawnSync(probe, changed, {
      timeout: 15000,
      killSignal: "SIGKILL",
      stdio: ["ignore", "pipe", "pipe"],
    });
    if (attempt.status !== 2 || attempt.stdout.length)
      throw Error("A substituted test selection was not refused");
  }
}
