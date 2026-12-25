import { randomInt } from "node:crypto";
import { respond } from "../../mcp/serve.ts";
import { record, turnId, validTurn } from "./pilot.ts";

const inputSchema = {
  type: "object",
  properties: {},
  required: [] as string[],
  additionalProperties: false,
};
type Frame = Record<string, unknown>;
type Selection = {
  name: string;
  prepare?: string;
  description: string;
  // Keep the reviewed text local until the transport is ready to write.
  review: (
    number: string,
    signal: AbortSignal,
    fresh: () => boolean,
    chat: string,
  ) => Promise<(() => unknown) | undefined>;
};

// These caller-supplied labels detect mix-ups. They cannot authorize private data.
export function address(frame: Frame, root: string) {
  const meta = record(record(frame.params)?._meta);
  const chat = meta?.threadId,
    model = record(meta?.["x-codex-turn-metadata"])?.model;
  if (!validTurn(chat) || !validTurn(model)) return;
  const turn = turnId(frame, root, chat, model, "user", "composer");
  if (turn)
    return { chat, turn, model, key: JSON.stringify([chat, model, turn]) };
}

// One instance per stdio connection. Never route a reply by the active window.
export function resumeRequest(
  root: string,
  selection: Selection,
  clock = () => performance.now(),
) {
  const catalog = [
    {
      name: selection.prepare ?? "prepare_resume",
      description:
        "Only on explicit request. Show the returned number in this chat before opening the Mac window.",
      inputSchema,
    },
    { name: selection.name, description: selection.description, inputSchema },
  ];
  const controller = new AbortController();
  let selectionId: unknown;
  let offer:
    { address: string; id: unknown; number: string; at: number } | undefined;
  let timer: NodeJS.Timeout | undefined;
  const close = () => {
    clearTimeout(timer);
    controller.abort();
  };
  const empty = () => ({ status: "closed" });
  function fresh() {
    if (!offer || controller.signal.aborted) return false;
    const elapsed = clock() - offer.at;
    return elapsed >= 0 && elapsed < 120000;
  }
  async function request(frame: Frame) {
    const { method, id } = frame;
    if (method === "notifications/cancelled") {
      close();
      return;
    }
    const withheld = () => respond(frame, empty, catalog);
    const refuse = () => {
      close();
      return id === undefined ? undefined : withheld;
    };
    if (method !== "tools/call") {
      if (selectionId !== undefined && id === selectionId) return refuse();
      return id === undefined ? undefined : withheld;
    }
    const args = record(frame.params);
    const target = address(frame, root);
    if (
      controller.signal.aborted ||
      selectionId !== undefined ||
      !target ||
      !(validTurn(id) || Number.isSafeInteger(id)) ||
      !args ||
      !record(args.arguments === undefined ? {} : args.arguments) ||
      Object.keys(args.arguments ?? {}).length
    )
      return refuse();
    if (!offer && args.name === catalog[0].name) {
      const number = String(randomInt(100000, 1000000));
      offer = { address: target.key, id, number, at: clock() };
      timer = setTimeout(close, 120000).unref();
      return () =>
        fresh() ? respond(frame, () => ({ number }), catalog) : withheld();
    }
    if (
      !offer ||
      args.name !== selection.name ||
      target.key !== offer.address ||
      id === offer.id ||
      !fresh()
    )
      return refuse();
    selectionId = id;
    try {
      const send = await selection.review(
        offer.number,
        controller.signal,
        fresh,
        target.chat,
      );
      if (!send || !fresh()) return refuse();
      // Recheck after any preceding writes. The connection is single-use
      // even if the operator cancels, the read fails or the reply is lost.
      return () => {
        try {
          if (!fresh()) return withheld();
          const value = send();
          return fresh() ? respond(frame, () => value, catalog) : withheld();
        } catch {
          return withheld();
        } finally {
          close();
        }
      };
    } catch {
      return refuse();
    }
  }
  return { request, close };
}
