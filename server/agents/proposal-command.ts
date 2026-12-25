import { randomUUID } from "node:crypto";
import { readSync, writeSync } from "node:fs";
import { Worker } from "node:worker_threads";
import { approvalDirectory } from "./approval-directory.ts";
import { proposalSession } from "./proposal-session.ts";
import {
  manageWriters,
  type EnrollmentRequest,
} from "../projects/proposal-enrollment.ts";
import { connectDesktop } from "../lessons/desktop/admit.ts";
import { connectionDiagnostics } from "../projects/connection-diagnostics.ts";
import { manageDesktop } from "../projects/desktop-enrollment.ts";
import { authorizedLessonHost } from "./lesson-peer.ts";

// The native parent owns both ends at creation and passes one end to us.
// No client input is multiplexed onto this authenticated socket.
function exchange(message: object, limit: number, until?: number) {
  const request = Buffer.from(JSON.stringify(message) + "\n");
  if (request.length > 65536 || writeSync(0, request) !== request.length)
    throw Error("Control unavailable");
  const buffer = Buffer.alloc(limit);
  let offset = 0;
  while (offset < limit && (until === undefined || performance.now() < until)) {
    let read: number;
    try {
      read = readSync(0, buffer, offset, limit - offset, null);
    } catch (error) {
      // Only pre-ticket checks and a human preview get a deadline here.
      // Continue the same read. Never send another request.
      const code = (error as NodeJS.ErrnoException).code;
      if (until !== undefined && code === "EAGAIN") continue;
      throw error;
    }
    if (!read) break;
    const end = buffer.indexOf(10, offset);
    offset += read;
    if (end !== -1) {
      if (end !== offset - 1) break;
      return JSON.parse(buffer.toString("utf8", 0, end));
    }
  }
  throw Error("Control unavailable");
}

const actions = [
  "lesson-proposals",
  "lesson-enrollment",
  "desktop-drafts",
  "desktop-enrollment",
  "connection-diagnostics",
] as const;
type Action = (typeof actions)[number];
export function isProposal(action: unknown): action is Action {
  return actions.some((name) => action === name);
}

export async function proposalCommand(action: Action) {
  return proposalExchange(action, approvalDirectory());
}

// The production entry point supplies the fixed installation directory.
export async function proposalExchange(action: Action, directory: string) {
  const host = authorizedLessonHost();
  if (!host) throw Error("Missing host");
  const parent = process.ppid;
  const current = (until?: number) => {
    const live = authorizedLessonHost(until);
    if (live === null) return null;
    return !!live && live.equals(host);
  };

  if (
    action === "lesson-enrollment" ||
    action === "desktop-enrollment" ||
    action === "connection-diagnostics"
  ) {
    const challenge = randomUUID();
    const reply = exchange({ version: 1, challenge }, 65536);
    if (reply?.challenge !== challenge || reply.version !== 1 || !current())
      throw Error("Missing decision");
    const live = () => process.ppid === parent;
    const view =
      action === "connection-diagnostics"
        ? connectionDiagnostics(directory, reply.request)
        : action === "desktop-enrollment"
          ? manageDesktop(directory, reply.request, live)
          : manageWriters(directory, reply.request as EnrollmentRequest, live);
    if (action === "connection-diagnostics" && (!live() || !current()))
      throw Error("Missing host");
    const data = Buffer.from(JSON.stringify(view) + "\n");
    if (data.length > 65536 || writeSync(0, data) !== data.length)
      throw Error();
    return;
  }

  const desktop = action === "desktop-drafts";
  const { recallOnly, confirmation, execute } = proposalSession(
    directory,
    desktop ? connectDesktop : process.cwd(),
    current,
    exchange,
  );
  const reader = new Worker(new URL("./proposal-stream.ts", import.meta.url), {
    workerData: desktop
      ? "desktop"
      : confirmation
        ? "grok-confirm"
        : recallOnly,
  });
  await new Promise<void>((resolve, reject) => {
    reader.once("error", reject);
    reader.once("exit", (code) => (code === 0 ? resolve() : reject(Error())));
    reader.on("message", ({ raw, cancelled, until }) => {
      const match = execute(raw, cancelled, until);
      reader.postMessage(
        recallOnly && match === true && performance.now() < until,
      );
    });
  });
}
