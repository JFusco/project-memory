import { randomInt } from "node:crypto";
import { respond } from "../../mcp/serve.ts";
import { identity, type Identity } from "../../projects/identity.ts";
import type { Panel } from "../ask/review.ts";
import { record, validTurn } from "./pilot.ts";
import { address } from "./resume-request.ts";
import { saveProposal, saveTools } from "./save-proposal.ts";
import { reviewSave, type SaveReview } from "./save-review.ts";

type Frame = Record<string, unknown>;
type Address = NonNullable<ReturnType<typeof address>>;
type Attempt = SaveReview & {
  key: string;
  id: unknown;
  submitted: boolean;
  stop: () => void;
};

function reply(id: unknown, value: unknown) {
  const content = [{ type: "text", text: JSON.stringify(value) }];
  return { jsonrpc: "2.0", id, result: { content } };
}

// Each explicit save has its own deadline and abort signal, even on a shared pipe.
export function saveRequest(
  home: string,
  initial: Identity,
  show: (panel: Panel, signal: AbortSignal) => Promise<number | null>,
  present: () => boolean,
  clock = () => performance.now(),
) {
  let pending: Attempt | undefined;
  let closed = false;
  const ids = new Set<unknown>();
  const turns = new Set<string>();
  function consume(id: unknown, target: Address | undefined | false) {
    let freshTurn = true;
    if (target && pending?.key !== target.key) {
      const turn = JSON.stringify([target.chat, target.turn]);
      freshTurn = !turns.has(turn);
      turns.add(turn);
    }
    if (id === undefined) return freshTurn;
    if (!(validTurn(id) || Number.isSafeInteger(id)) || ids.has(id))
      return false;
    ids.add(id);
    return freshTurn;
  }
  function abort(frame?: Frame) {
    pending?.stop();
    if (frame) {
      const target =
        frame.method === "tools/call" && address(frame, initial.root);
      consume(frame.id, target);
    }
  }
  function close() {
    closed = true;
    abort();
  }
  function prepare(target: Address, id: unknown) {
    const start = clock();
    const repo = identity(initial.root);
    if (
      repo.project !== initial.project ||
      repo.tree !== initial.tree ||
      repo.root !== initial.root ||
      !present()
    )
      throw Error();
    const elapsed = clock() - start;
    if (!(elapsed >= 0 && elapsed < 120000)) throw Error();
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(stop, 120000 - elapsed).unref();
    function stop() {
      clearTimeout(timer);
      if (pending?.signal === signal) pending = undefined;
      controller.abort();
    }
    function fresh() {
      const elapsed = clock() - start;
      return !closed && !signal.aborted && elapsed >= 0 && elapsed < 120000;
    }
    const active = () => fresh() && present() && fresh();
    const number = String(randomInt(100000, 1000000));
    pending = {
      repo,
      chat: target.chat,
      key: target.key,
      number,
      signal,
      active,
      fresh,
      stop,
      id,
      submitted: false,
    };
    return () => {
      if (active()) return reply(id, { number });
      stop();
      return reply(id, { status: "closed" });
    };
  }
  function complete(id: string | number) {
    if (pending?.id === id) pending.id = undefined;
  }
  async function request(frame: Frame, overlapping = false) {
    const { method, id } = frame;
    const params = record(frame.params);
    if (method === "notifications/cancelled") {
      if (pending?.id !== undefined && params?.requestId === pending.id)
        abort();
      return;
    }
    const refused = () => reply(id, { status: "closed" });
    const refuse = () => {
      abort();
      return id === undefined ? undefined : refused;
    };
    if (closed) return refuse();
    const target = method === "tools/call" && address(frame, initial.root);
    if (!consume(id, target)) return refuse();
    if (method !== "tools/call") {
      return id === undefined
        ? undefined
        : () => respond(frame, () => undefined, saveTools);
    }
    if (!params || !target || id === undefined) return refuse();
    if (overlapping || (pending && pending.key !== target.key)) return refuse();
    const previous = pending;
    try {
      if (params.name === "prepare_save" && !pending) {
        const args =
          params.arguments === undefined ? {} : record(params.arguments);
        if (!args || Object.keys(args).length) return refuse();
        return prepare(target, id);
      }
      const attempt = pending;
      if (
        !attempt ||
        attempt.submitted ||
        params.name !== "propose_save" ||
        !attempt.active()
      )
        return refuse();
      attempt.id = id;
      attempt.submitted = true;
      let input;
      try {
        input = saveProposal(params.arguments);
      } catch {
        attempt.stop();
        return () => reply(id, { status: "invalid" });
      }
      const commit = await reviewSave(home, show, clock, attempt, input);
      if (!commit || !attempt.active()) {
        attempt.stop();
        return refused;
      }
      // The writer calls this once, after earlier frames have drained.
      return () => {
        try {
          if (!attempt.active()) return refused();
          return reply(id, commit());
        } catch {
          return refused();
        } finally {
          attempt.stop();
        }
      };
    } catch {
      previous?.stop();
      return refused;
    }
  }
  return { request, abort, close, complete };
}
