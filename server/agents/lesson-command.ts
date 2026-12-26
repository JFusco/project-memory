import { randomUUID } from "node:crypto";
import { Socket } from "node:net";
import { Worker } from "node:worker_threads";
import { fields } from "../privacy/filter.ts";
import { countOnMac } from "./lesson-counts.ts";
import { reviewOnMac } from "./mac-review.ts";
import { authorizedLessonHost } from "./lesson-peer.ts";

// Synchronous authentication inspects the actual inherited socket, before
// opening stdin or consulting any selection. The CLI has no approval flag.
export async function lessonCommand() {
  const host = authorizedLessonHost();
  if (!host) throw Error();
  const challenge = randomUUID();
  const input = new Socket({
    fd: 0,
    readable: true,
    writable: true,
    allowHalfOpen: true,
  });
  function write(value: unknown, limit: number) {
    const data = JSON.stringify(value);
    if (!data || Buffer.byteLength(data) > limit) throw Error();
    input.write(data + "\n");
  }
  const cancelled = new Int32Array(new SharedArrayBuffer(4));
  const deadline = performance.now() + 600000;
  let nonce: string | undefined;
  let worker: Worker | undefined;
  let started = false;
  let attempts = 0;
  let buffer = Buffer.alloc(0);
  let finished = false;
  const timer = setTimeout(cancel, 10000);
  const limit = setTimeout(cancel, 600000);
  function cancel() {
    if (Atomics.compareExchange(cancelled, 0, 0, 1)) return;
    if (!started) finish({ state: "unavailable" });
    worker?.postMessage(null);
  }
  let complete: () => void;
  const done = new Promise<void>((resolve) => {
    complete = resolve;
  });
  function finish(value: unknown) {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    clearTimeout(limit);
    try {
      write(value, 1048575);
    } catch {
      process.exitCode = 1;
    }
    input.setTimeout(5000, () => input.destroy());
    input.end(() => input.destroy());
    complete();
  }
  function display(message: {
    nonce?: string;
    display?: unknown;
    result?: unknown;
  }) {
    if (message.result) {
      finish(message.result);
      return;
    }
    if (Atomics.load(cancelled, 0)) {
      worker?.postMessage(null);
      return;
    }
    if (++attempts > 16 || nonce || !message.nonce || !message.display) {
      cancel();
      return;
    }
    nonce = message.nonce;
    try {
      write(message, 65536);
    } catch {
      cancel();
    }
  }
  function accept(frame: unknown) {
    const same = authorizedLessonHost();
    if (!same || !host || !same.equals(host) || performance.now() >= deadline)
      throw Error();
    if (!started) {
      const hello = fields(frame, ["version", "challenge", "request"]);
      if (hello.version !== 1 || hello.challenge !== challenge) throw Error();
      frame = hello.request;
      started = true;
      clearTimeout(timer);
      const action = (frame as Record<string, unknown>)?.action;
      if (action === "pinLessonCounts" || action === "countLessons") {
        finish(countOnMac(frame));
        return;
      }
      if (
        action !== "open" &&
        action !== "unassignedOpen" &&
        action !== "unassignedList"
      ) {
        void reviewOnMac(frame).then(finish, () =>
          finish({ state: "unavailable" }),
        );
        return;
      }
      worker = new Worker(new URL("./lesson-worker.ts", import.meta.url), {
        workerData: { raw: frame, cancelled, deadline, host },
      });
      worker.on("message", display);
      worker.once("error", () => finish({ state: "uncertain" }));
      worker.once("exit", () => finish({ state: "uncertain" }));
      return;
    }
    const answer = fields(frame, ["nonce", "choice"]);
    if (!worker || !nonce || nonce !== answer.nonce) throw Error();
    nonce = undefined;
    worker.postMessage(answer);
  }
  input.once("error", cancel).once("end", cancel).once("close", cancel);
  input.on("data", (chunk: Buffer) => {
    if (finished || Atomics.load(cancelled, 0)) return;
    if (buffer.length + chunk.length > 65537) {
      cancel();
      return;
    }
    buffer = Buffer.concat([buffer, chunk]);
    const end = buffer.indexOf(10);
    if (end < 0) return;
    if (end !== buffer.length - 1) {
      cancel();
      return;
    }
    const data = buffer.subarray(0, end);
    buffer = Buffer.alloc(0);
    try {
      accept(
        JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(data)),
      );
    } catch {
      cancel();
      // An already accepted decision must still report its real outcome.
      if (Atomics.load(cancelled, 0) !== 2) finish({ state: "unavailable" });
    }
  });
  write({ version: 1, challenge }, 1024);
  await done;
}
