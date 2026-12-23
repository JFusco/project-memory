import { randomUUID } from "node:crypto";
import { readSync, realpathSync, writeSync } from "node:fs";
import { Worker } from "node:worker_threads";
import { userInfo } from "node:os";
import { join } from "node:path";
import { connectWriter } from "../lessons/inbox/delivery.ts";
import {
  manageWriters,
  type EnrollmentRequest,
} from "../projects/proposal-enrollment.ts";
import { automaticRecipient } from "../projects/recipient.ts";
import { hash } from "../projects/proposal-routes.ts";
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
  const installed = "/Applications/Project Memory.app/Contents";
  if (realpathSync.native(process.execPath) !== installed + "/Helpers/node")
    throw Error("Installation unavailable");
  const directory = join(
    userInfo().homedir,
    "Library/Application Support/local.projectmemory.dashboard",
  );
  return proposalExchange(action, directory);
}

// The production entry point supplies the fixed installation directory.
export async function proposalExchange(
  action: "lesson-proposals" | "lesson-enrollment",
  directory: string,
) {
  const host = authorizedLessonHost();
  if (!host) throw Error("Missing host");
  const parent = process.ppid;
  const current = () => {
    const live = authorizedLessonHost();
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

  const submit = proposalSubmission(directory, process.cwd(), current);
  const reader = new Worker(new URL("./proposal-stream.ts", import.meta.url));
  await new Promise<void>((resolve, reject) => {
    reader.once("error", reject);
    reader.once("exit", (code) => (code === 0 ? resolve() : reject(Error())));
    reader.on("message", ({ raw, cancelled }) => {
      submit(raw, cancelled);
      reader.postMessage(null);
    });
  });
}

// Called only after authentication of the native host. Pin once, even if
// private enrollment is unavailable, and keep serving the fixed protocol.
export function proposalSubmission(
  directory: string,
  checkout: string,
  current: () => boolean,
  control: typeof exchange = exchange,
) {
  function assertion(phase: string, ticket?: string) {
    const nonce = randomUUID();
    const reply = control({ phase, nonce, ticket }, 512);
    if (reply?.nonce !== nonce || Object.hasOwn(reply, "denied"))
      throw Error("No client");
    const count = Object.keys(reply).length;
    if (phase === "join") {
      if (count !== 3 || !automaticRecipient(reply.agent) || !hash(reply.build))
        throw Error("No client");
    } else if (phase === "begin") {
      if (
        count !== 2 ||
        typeof reply.ticket !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          reply.ticket,
        )
      )
        throw Error("No client");
    } else if (count !== 1) throw Error("No client");
    return reply;
  }

  const { agent, build } = assertion("join");
  let deliver: ReturnType<typeof connectWriter> | undefined;
  try {
    deliver = connectWriter(directory, checkout, agent, build);
  } catch {
    // Enrollment failure disables this connection for its entire lifetime.
  }
  const parent = process.ppid;
  let retired = false;
  return (raw: unknown, cancelled: Int32Array) => {
    const active = () => !retired && Atomics.load(cancelled, 0) === 0;
    if (!deliver || !active()) return;
    try {
      if (!current()) throw Error();
      if (!active()) return;
      const { ticket } = assertion("begin");
      if (!active()) return;
      const until = performance.now() + 2500;
      let consumed = false;
      const check = (phase: "reserve" | "live") => {
        if (!active() || process.ppid !== parent || performance.now() >= until)
          return false;
        try {
          assertion(phase, phase === "reserve" ? ticket : undefined);
          return active() && performance.now() < until;
        } catch {
          retired = true;
          return false;
        }
      };
      deliver(
        raw,
        () => check("live"),
        () => {
          if (consumed) return false;
          consumed = true;
          return check("reserve");
        },
        until,
      );
    } catch {
      // A cancellation while waiting for the reservation is local to this
      // call. Native denials still retire the session inside check().
      if (Atomics.load(cancelled, 0) === 0) retired = true;
    }
  };
}
