import { randomUUID } from "node:crypto";
import { connectInventoryRecall } from "../lessons/inbox/recall.ts";
import { connectWriter } from "../lessons/inbox/delivery.ts";
import { automaticRecipient } from "../projects/recipient.ts";
import { hash } from "../projects/proposal-routes.ts";

// Called only after authentication of the native host. Pin once, even if
// private enrollment is unavailable, and keep serving the fixed protocol.
export function proposalSession(
  directory: string,
  checkout: string,
  current: (until?: number) => boolean | null,
  control: (message: object, limit: number) => Record<string, unknown>,
) {
  function assertion(phase: string, ticket?: string) {
    const nonce = randomUUID();
    const reply = control({ phase, nonce, ticket }, 512);
    if (reply?.nonce !== nonce || Object.hasOwn(reply, "denied"))
      throw Error("No client");
    const count = Object.keys(reply).length;
    if (phase === "join") {
      const expected = reply.mode === "recall" ? 4 : 3;
      if (
        count !== expected ||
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

  const { agent, build, mode } = assertion("join");
  if (typeof agent !== "string" || typeof build !== "string") throw Error();
  const recallOnly = mode === "recall";
  let lookup: ReturnType<typeof connectInventoryRecall> | undefined;
  let deliver: ReturnType<typeof connectWriter> | undefined;
  try {
    if (recallOnly)
      lookup = connectInventoryRecall(directory, checkout, agent, build);
    else deliver = connectWriter(directory, checkout, agent, build);
  } catch {
    // Enrollment failure disables this connection for its entire lifetime.
  }
  const parent = process.ppid;
  let retired = false;
  function execute(raw: unknown, cancelled: Int32Array, deadline?: number) {
    // Recall includes per-request authentication in the lookup budget.
    // A proposal still receives its existing budget after the ticket arrives.
    if (recallOnly && !Number.isFinite(deadline)) return;
    let until = recallOnly ? deadline! : Infinity;
    const active = () => {
      if (process.ppid !== parent) retired = true;
      return (
        !retired &&
        Atomics.load(cancelled, 0) === 0 &&
        performance.now() < until
      );
    };
    if ((!deliver && !lookup) || !active()) return;
    let authenticated = false;
    try {
      const host = current(recallOnly ? deadline : undefined);
      if (recallOnly && host === null) return;
      if (!host) throw Error();
      if (!active()) return;
      const { ticket } = assertion("begin");
      if (typeof ticket !== "string") throw Error();
      authenticated = true;
      if (!active()) return;
      if (!recallOnly) until = performance.now() + 2500;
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
      if (recallOnly)
        return (
          raw === undefined &&
          lookup?.(live, reserve, until) === true &&
          reservation.accepted &&
          live()
        );
      deliver?.(raw, live, reserve, until);
    } catch {
      // An invalid host or incomplete begin retires even when cancellation
      // races its reply. A cancelled reservation is local to this call.
      if (!authenticated || Atomics.load(cancelled, 0) === 0) retired = true;
    }
  }
  return { recallOnly, execute };
}
