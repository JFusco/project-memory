import { hintContent } from "./inventory-hint.ts";
import type { Readable, Writable } from "node:stream";
import { proposalFrames } from "./proposal-frame.ts";
import {
  proposalProtocol,
  type ProposalReply,
  type ProposalMode,
} from "./proposal-protocol.ts";

type Ticket = ProposalReply & {
  until?: number;
  cancelled?: boolean;
  controller?: AbortController;
};

export async function serveSuggestions(
  input: Readable,
  output: Writable,
  execute: (
    raw: unknown,
    signal: AbortSignal,
    until?: number,
  ) => Promise<void | boolean>,
  mode: ProposalMode = false,
): Promise<void> {
  const recallOnly = mode === true;
  const pending = new Map<string | number, Ticket>();
  const queue: Ticket[] = [];
  let closed = false,
    running = false;
  const done = Promise.withResolvers<void>();
  let release: (() => void) | undefined;

  function disconnect() {
    if (closed) return;
    closed = true;
    queue.length = 0;
    for (const ticket of pending.values()) ticket.controller?.abort();
    pending.clear();
    input.off("data", read);
    input.destroy();
    release?.();
    // Let a reserved submission finish even if its caller has gone away.
    if (!running) done.resolve();
  }

  // destroy() can set the stream flags before its close event arrives.
  function connected() {
    if (
      input.destroyed ||
      input.readableEnded ||
      output.destroyed ||
      output.writableEnded
    )
      disconnect();
    return !closed;
  }

  function send({ id, result, error, until }: Ticket, match: boolean) {
    return new Promise<void>((resolve) => {
      release = resolve;
      if (match && until !== undefined && performance.now() < until)
        result = { ...result, ...hintContent(true) };
      output.write(
        JSON.stringify({ jsonrpc: "2.0", id, result, error }) + "\n",
        (failed) => {
          if (failed) disconnect();
          if (id !== null) pending.delete(id);
          release = undefined;
          resolve();
        },
      );
    });
  }

  async function drain() {
    if (running) return;
    running = true;
    try {
      while (queue.length && connected()) {
        const ticket = queue.shift()!;
        let match = false;
        const lookup =
          recallOnly &&
          ticket.lookup &&
          ticket.until !== undefined &&
          performance.now() < ticket.until;
        const proposal =
          ticket.proposal &&
          (ticket.until === undefined || performance.now() < ticket.until);
        if (!ticket.cancelled && (proposal || lookup)) {
          ticket.controller = new AbortController();
          try {
            const hit = await execute(
              ticket.proposal,
              ticket.controller.signal,
              ticket.until,
            );
            match = lookup === true && hit === true;
          } catch {
            // Every outcome, including a lost commit acknowledgement, has
            // the same receipt. Do not retry or forward diagnostics.
          }
          delete ticket.controller;
        }
        delete ticket.proposal;
        if (connected() && !ticket.cancelled) await send(ticket, match);
        else if (ticket.id !== null) pending.delete(ticket.id);
      }
    } catch {
      disconnect();
    } finally {
      running = false;
      if (closed) done.resolve();
    }
  }

  const respond = proposalProtocol(
    (id) => pending.has(id),
    (id) => {
      const ticket = pending.get(id);
      if (!ticket) return;
      ticket.cancelled = true;
      ticket.controller?.abort();
      const index = queue.indexOf(ticket);
      if (index >= 0) {
        queue.splice(index, 1);
        pending.delete(id);
      }
    },
    mode,
  );
  // Admit frames as they arrive, even during an outstanding write. Reserve
  // IDs through the output callback and never enqueue raw messages.
  const receive = proposalFrames((message, received) => {
    if (closed) throw Error();
    const ticket: Ticket | undefined = respond(message);
    if (!ticket) return;
    // Include time spent queued behind an earlier lookup or output write.
    if (recallOnly && ticket.lookup) ticket.until = performance.now() + 2500;
    if (typeof mode === "function" && ticket.proposal)
      ticket.until = received + 2500;
    if (queue.length >= 16) throw Error();
    if (ticket.id !== null) pending.set(ticket.id, ticket);
    queue.push(ticket);
    void drain();
  });
  function read(chunk: Buffer) {
    try {
      receive(chunk);
    } catch {
      disconnect();
    }
  }

  input.once("error", disconnect);
  input.once("close", disconnect);
  input.once("end", disconnect);
  output.once("error", disconnect);
  output.once("close", disconnect);
  output.once("finish", disconnect);
  if (connected()) input.on("data", read);
  await done.promise;
  input.off("end", disconnect);
  input.off("close", disconnect);
  output.off("close", disconnect);
  output.off("finish", disconnect);
  // A write already handed off may still emit an error after input EOF.
  if (!release && !output.destroyed) output.off("error", disconnect);
}
