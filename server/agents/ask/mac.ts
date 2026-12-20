import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { Panel } from "./review.ts";

const windowPath = fileURLToPath(
  new URL(
    "../../../dist/Project Memory Review.app/Contents/MacOS/ProjectMemoryReview",
    import.meta.url,
  ),
);

export function macPanel(panel: Panel) {
  if (process.platform !== "darwin") throw Error();
  const response = execFileSync(windowPath, [], {
    input: JSON.stringify(panel),
    encoding: "utf8",
    timeout: 120_000,
    killSignal: "SIGKILL",
    maxBuffer: 1024,
    stdio: ["pipe", "pipe", "ignore"],
    env: { PATH: "/usr/bin:/bin" },
  }).trim();
  if (response === "cancel") return null;
  if (!/^(0|[1-9]\d?)$/.test(response)) throw Error();
  return Number(response);
}
