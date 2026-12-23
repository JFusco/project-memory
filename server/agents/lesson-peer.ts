import { spawnSync } from "node:child_process";
import { isMainThread } from "node:worker_threads";
import { fstatSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";

// No caller-selected executable or authority from the request. The native
// check inherits the actual descriptor without consuming the first frame.
export function authorizedLessonHost(): Buffer | false {
  try {
    if (process.platform !== "darwin" || !fstatSync(0).isSocket()) return false;
    const contents = resolve(
      realpathSync.native(import.meta.dirname),
      "../../../..",
    );
    const check = join(contents, "MacOS/ProjectMemory");
    if (
      !contents.endsWith(".app/Contents") ||
      realpathSync.native(process.argv[1]) !==
        join(
          contents,
          "Resources/engine/server",
          isMainThread ? "cli.ts" : "agents/lesson-worker.ts",
        ) ||
      realpathSync.native(import.meta.filename) !==
        join(contents, "Resources/engine/server/agents/lesson-peer.ts") ||
      realpathSync.native(process.execPath) !==
        join(contents, "Helpers/node") ||
      realpathSync.native(check) !== check
    )
      return false;
    const reply = spawnSync(check, ["--check-lesson-host"], {
      cwd: "/",
      env: { PATH: "/usr/bin:/bin" },
      stdio: ["inherit", "pipe", "pipe"],
      maxBuffer: 4096,
      timeout: 15000,
      killSignal: "SIGKILL",
    });
    return (
      !reply.error &&
      reply.status === 0 &&
      !reply.signal &&
      reply.stdout.length === 32 &&
      reply.stderr.length === 0 &&
      reply.stdout
    );
  } catch {
    return false;
  }
}
