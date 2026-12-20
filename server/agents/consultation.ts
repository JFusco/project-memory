import type { Totals } from "../lessons/evaluation/totals.ts";
import type { connect } from "./connection.ts";

type Link = ReturnType<typeof connect>;

// The trusted launcher dedicates a single live chat to one known signal.
// Forward its MCP messages unchanged. Never infer a method or a grade.
export function consultation(
  link: Link,
  peer: Parameters<Link["request"]>[0],
  counts: Totals,
) {
  const input = Object.freeze({});
  let controls: ReturnType<Link["observe"]>;
  let ended = false;

  function request(message: Record<string, unknown>) {
    const reply = link.request(peer, message);
    if (
      !ended &&
      !controls &&
      message.method === "tools/call" &&
      reply &&
      "result" in reply
    ) {
      const name = (message.params as Record<string, unknown>)?.name;
      if (name === "choose_task" || name === "autosave") {
        // A fresh selection has no checkpoint yet. The existing observation
        // gate owns eligibility, including revocation and prior recall.
        try {
          controls = link.observe(peer, counts, {
            input: () => input,
            witness: () => undefined,
            grade: () => undefined,
          });
        } catch {
          // A lost connection cannot undo an already committed save.
          ended = true;
        }
      }
    }
    return reply;
  }

  // Only the host can establish the end of the observation window. A
  // disconnect, replacement save or withdrawal leaves the attempt unresolved.
  function finish() {
    ended = true;
    controls?.finish();
  }

  return Object.freeze({ request, finish });
}
