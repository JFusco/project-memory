import { randomUUID } from "node:crypto";
import { respond } from "../../mcp/serve.ts";
import type { Identity } from "../../projects/identity.ts";
import type { progressWriter } from "../../sessions/progress.ts";
import { draftWorkspace } from "./draft-workspace.ts";
import { record, validTurn } from "./pilot.ts";
import { address } from "./resume-request.ts";
import { resumeSaved } from "./resume-saved.ts";
import { progressTools } from "./progress-tools.ts";

// One local decision authorizes one pipe. Metadata rejects mix-ups, never
// confers authority. Only the single-use receipt can continue the writer.
export function progress(
  home: string,
  repo: Identity,
  show: Parameters<typeof resumeSaved>[2],
  present: () => boolean,
  clock = Date.now,
) {
  let closed = false;
  let start: number | undefined;
  let channel: string | undefined;
  let receipt: string | undefined;
  let write: ReturnType<typeof progressWriter> | undefined;
  let retire: (() => void) | undefined;
  const ids = new Set<unknown>();
  const begin = resumeSaved(
    home,
    repo,
    show,
    present,
    clock,
    (stage, closeSession) => {
      if (closed) throw Error();
      start = clock();
      retire = closeSession;
      write = stage;
      receipt = randomUUID();
      return receipt;
    },
  );
  function close() {
    closed = true;
    write = undefined;
    receipt = undefined;
    begin.close();
    const release = retire;
    retire = undefined;
    try {
      release?.();
    } catch {
      /* No live capability survives a lost store. */
    }
  }
  function fresh() {
    const elapsed = clock() - (start ?? NaN);
    return !closed && elapsed >= 0 && elapsed < 8 * 3600000;
  }
  function live() {
    return fresh() && present() && fresh();
  }
  async function request(frame: Record<string, unknown>) {
    const { id, method } = frame;
    const empty = () =>
      respond(frame, () => ({ status: "closed" }), progressTools);
    const refuse = () => {
      close();
      return id === undefined ? undefined : empty;
    };
    if (method === "notifications/cancelled") return refuse();
    if (method !== "tools/call") {
      if (ids.has(id)) return refuse();
      return id === undefined ? undefined : empty;
    }
    const params = record(frame.params);
    const target = address(frame, repo.root);
    if (
      closed ||
      !params ||
      !target ||
      draftWorkspace(params._meta) !== repo.root ||
      !(validTurn(id) || Number.isSafeInteger(id)) ||
      ids.has(id)
    )
      return refuse();
    ids.add(id);
    const key = JSON.stringify([target.chat, target.model]);
    channel ??= key;
    if (channel !== key) return refuse();
    if (!write) {
      const render = await begin.request(frame);
      return () => {
        if (closed || !render) return empty();
        const reply = render();
        if (
          params.name === "start_progress" &&
          (!write ||
            !live() ||
            !reply ||
            !("result" in reply) ||
            !reply.result.content?.[0] ||
            JSON.parse(reply.result.content[0].text).receipt !== receipt)
        ) {
          close();
          return empty();
        }
        return reply;
      };
    }
    return () => {
      let committed = false;
      const result = respond(
        frame,
        (name, input) => {
          const { receipt: given, ...note } = input;
          if (!write || !receipt || given !== receipt || !live()) throw Error();
          if (name === "stop_progress") {
            close();
            return { status: "closed" };
          }
          if (name !== "draft_progress") throw Error();
          const drafted = write(note, live);
          if (!drafted) {
            close();
            return { drafted: false };
          }
          receipt = randomUUID();
          committed = true;
          return { drafted, receipt };
        },
        progressTools,
      );
      if (!committed) close();
      return result;
    };
  }
  return { request, close };
}
