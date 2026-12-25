import { randomUUID } from "node:crypto";
import { connectInventoryRecall } from "../lessons/inbox/recall.ts";
import { confirmGrok } from "./grok/confirm.ts";
import {
  connectConfirmedWriter,
  connectWriter,
} from "../lessons/inbox/delivery.ts";
import { automaticRecipient } from "../projects/recipient.ts";
import { hash } from "../projects/proposal-routes.ts";
import type { connectDesktop } from "../lessons/desktop/admit.ts";

// Called only after authentication of the native host. Pin once, even if
// private enrollment is unavailable, and keep serving the fixed protocol.
export function proposalSession(
  directory: string,
  target: string | typeof connectDesktop,
  current: (until?: number) => boolean | null,
  control: (
    message: object,
    limit: number,
    until?: number,
  ) => Record<string, unknown>,
) {
  const desktop = typeof target === "function";
  function assertion(phase: string, ticket?: string, until?: number) {
    const nonce = randomUUID();
    const reply = control({ phase, nonce, ticket }, 512, until);
    if (until !== undefined && performance.now() >= until)
      throw Error("No client");
    if (reply?.nonce !== nonce || Object.hasOwn(reply, "denied"))
      throw Error("No client");
    const count = Object.keys(reply).length;
    if (phase === "join") {
      const confirmation = reply.mode === "grok-confirm";
      const expected =
        desktop || reply.mode === "recall" || confirmation ? 4 : 3;
      if (
        count !== expected ||
        (confirmation && reply.agent !== "grok") ||
        desktop !== (reply.mode === "desktop") ||
        desktop !== (reply.agent === "codex-desktop") ||
        typeof reply.agent !== "string" ||
        !automaticRecipient(reply.agent) ||
        !hash(reply.build)
      )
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

  // The native peer identifies the CLI only in its authenticated join reply.
  // No writer or reservation exists yet. Desktop keeps its original wait.
  const joinUntil = desktop ? undefined : performance.now() + 5000;
  const { agent, build, mode } = assertion("join", undefined, joinUntil);
  if (typeof agent !== "string" || typeof build !== "string") throw Error();
  const recallOnly = mode === "recall";
  const confirmation = mode === "grok-confirm";
  const timed = desktop || recallOnly;
  let stage: ReturnType<typeof connectDesktop> | undefined;
  let lookup: ReturnType<typeof connectInventoryRecall> | undefined;
  let deliver: ReturnType<typeof connectWriter> | undefined;
  let prepare: ReturnType<typeof connectConfirmedWriter> | undefined;
  try {
    if (desktop) stage = target(directory, build);
    else if (recallOnly)
      lookup = connectInventoryRecall(directory, target, agent, build);
    else if (confirmation)
      prepare = connectConfirmedWriter(directory, target, agent, build);
    else deliver = connectWriter(directory, target, agent, build);
  } catch {
    // A broken queue must not leave a silent, permanently inert Desktop
    // helper. Leave the CLI fallback behavior unchanged.
    if (desktop) throw Error("Desktop drafts unavailable");
  }
  const parent = process.ppid;
  let retired = false;
  function execute(raw: unknown, cancelled: Int32Array, deadline?: number) {
    // CLI writers start their budget after receiving a ticket.
    if (timed && !Number.isFinite(deadline)) return;
    // Leave room for the original write budget inside a ten-second call.
    // The host and signed client checks share this pre-ticket allowance.
    const authUntil =
      agent === "codex" && !timed ? performance.now() + 6000 : undefined;
    let until = timed ? deadline! : (authUntil ?? Infinity);
    const active = () => {
      const stopped = Atomics.load(cancelled, 0) !== 0;
      if (process.ppid !== parent || (confirmation && stopped)) retired = true;
      return !retired && !stopped && performance.now() < until;
    };
    if ((!deliver && !prepare && !lookup && !stage) || !active()) return;
    let authenticated = false;
    try {
      const host = current(timed ? deadline : authUntil);
      if (timed && host === null) return;
      if (!host) throw Error();
      if (!active()) return;
      const confirmed = prepare?.(raw, (preview) => {
        if (!active()) return false;
        if (!confirmGrok(preview, control)) {
          retired = true;
          return false;
        }
        if (!active() || !current() || !active()) throw Error("Client changed");
        return true;
      });
      if (prepare && !confirmed) return;
      if (confirmed && !active()) throw Error("Confirmation cancelled");
      const { ticket } = assertion("begin", undefined, authUntil);
      if (typeof ticket !== "string") throw Error();
      authenticated = true;
      if (!active()) return;
      if (!timed) until = performance.now() + 2500;
      const reservation = { used: false, accepted: false };
      const check = (phase: "reserve" | "live") => {
        if (!active()) return false;
        try {
          assertion(phase, phase === "reserve" ? ticket : undefined);
          return active();
        } catch {
          retired = true;
          return false;
        }
      };
      const live = () => check("live");
      const reserve = () => {
        if (reservation.used) return false;
        reservation.used = true;
        reservation.accepted = check("reserve");
        return reservation.accepted;
      };
      if (desktop) {
        if (
          raw &&
          typeof raw === "object" &&
          "checkout" in raw &&
          typeof raw.checkout === "string" &&
          "draft" in raw &&
          Object.keys(raw).length === 2
        )
          stage?.(raw.checkout, raw.draft, live, reserve, until);
        return;
      }
      if (recallOnly)
        return (
          raw === undefined &&
          lookup?.(live, reserve, until) === true &&
          reservation.accepted &&
          live()
        );
      if (confirmed) return confirmed(live, reserve, until);
      deliver?.(raw, live, reserve, until);
    } catch {
      // An invalid host or incomplete begin retires even when cancellation
      // races its reply. A cancelled reservation is local to this call.
      if (!authenticated || Atomics.load(cancelled, 0) === 0) retired = true;
    }
  }
  return { recallOnly, confirmation, execute };
}
