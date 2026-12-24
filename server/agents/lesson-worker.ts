import { parentPort, workerData } from "node:worker_threads";
import { randomUUID } from "node:crypto";
import { approvalDirectory } from "./approval-directory.ts";
import { reviewOnMac } from "./mac-review.ts";
import { authorizedLessonHost } from "./lesson-peer.ts";
import { desktopReview } from "./desktop-review.ts";
import type { DesktopPanel } from "./desktop-panel.ts";
import type { PanelItem } from "./lesson-panel.ts";

// Kept separate from the controller so a SQLite lock wait never masks EOF.
const { raw, cancelled, deadline, host } = workerData as {
  host: Uint8Array;
  raw: unknown;
  cancelled: Int32Array;
  deadline: number;
};
// Only a pending (0) decision may become cancelled (1) or accepted (2).
const live = () => {
  if (!(performance.now() < deadline))
    Atomics.compareExchange(cancelled, 0, 0, 1);
  return Atomics.load(cancelled, 0) === 0;
};
const accept = () => {
  const peer = authorizedLessonHost();
  return (
    !!peer &&
    peer.equals(host) &&
    live() &&
    Atomics.compareExchange(cancelled, 0, 0, 2) === 0
  );
};
function present(display: PanelItem | DesktopPanel) {
  return new Promise<unknown>((resolve) => {
    const nonce = randomUUID();
    parentPort!.once("message", (message) => {
      resolve(
        live() && message?.nonce === nonce
          ? message.choice
          : { action: "cancel" },
      );
    });
    parentPort!.postMessage({ nonce, display });
  });
}
const action = (raw as Record<string, unknown>)?.action;
const result =
  action === "unassignedOpen" || action === "unassignedList"
    ? await desktopReview(raw, {
        present,
        live,
        accept,
        installation: approvalDirectory,
      })
    : await reviewOnMac(
        raw,
        present,
        Date.now,
        live,
        accept,
        approvalDirectory,
      );
parentPort!.postMessage({ result });
