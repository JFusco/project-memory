import { randomUUID } from "node:crypto";
import { readSync, writeSync } from "node:fs";
import { Worker } from "node:worker_threads";
import { approvalDirectory } from "./approval-directory.ts";
import { proposalSession } from "./proposal-session.ts";
import {
  manageWriters,
  type EnrollmentRequest,
} from "../projects/proposal-enrollment.ts";
import { authorizedLessonHost } from "./lesson-peer.ts";

// The native parent owns both ends at creation and passes one end to us.
// No client input is multiplexed onto this authenticated socket.
function exchange(message: object, limit: number) {
  const request = Buffer.from(JSON.stringify(message) + "\n");
  if (request.length > 65536 || writeSync(0, request) !== request.length)
    throw Error("Control unavailable");
  const buffer = Buffer.alloc(limit);
  let offset = 0;
  while (offset < limit) {
    const read = readSync(0, buffer, offset, limit - offset, null);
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

export async function proposalCommand(
  action: "lesson-proposals" | "lesson-enrollment",
) {
  return proposalExchange(action, approvalDirectory());
}

// The production entry point supplies the fixed installation directory.
export async function proposalExchange(
  action: "lesson-proposals" | "lesson-enrollment",
  directory: string,
) {
  const host = authorizedLessonHost();
  if (!host) throw Error("Missing host");
  const parent = process.ppid;
  const current = (until?: number) => {
    const live = authorizedLessonHost(until);
    if (live === null) return null;
    return !!live && live.equals(host);
  };

  if (action === "lesson-enrollment") {
    const challenge = randomUUID();
    const reply = exchange({ version: 1, challenge }, 65536);
    if (reply?.challenge !== challenge || reply.version !== 1 || !current())
      throw Error("Missing decision");
    const view = manageWriters(
      directory,
      reply.request as EnrollmentRequest,
      () => process.ppid === parent,
    );
    const data = Buffer.from(JSON.stringify(view) + "\n");
    if (data.length > 65536 || writeSync(0, data) !== data.length)
      throw Error();
    return;
  }

  const { recallOnly, execute } = proposalSession(
    directory,
    process.cwd(),
    current,
    exchange,
  );
  const reader = new Worker(new URL("./proposal-stream.ts", import.meta.url), {
    workerData: recallOnly,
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
