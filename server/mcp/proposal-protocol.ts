import { capabilities, client, version } from "./proposal-handshake.ts";
import { only, record, requestId } from "./proposal-frame.ts";
import {
  desktopDraft,
  desktopCall,
  type WorkspaceFilter,
} from "./desktop-draft.ts";
import { suggestion, suggestionCall } from "./suggestion.ts";
import { hintContent, inventoryHint } from "./inventory-hint.ts";

const modern = "2026-07-28",
  legacy = "2025-11-25";
const supportedVersions = [modern, legacy];
const versionKey = "io.modelcontextprotocol/protocolVersion";
const capabilitiesKey = "io.modelcontextprotocol/clientCapabilities";
const infoKey = "io.modelcontextprotocol/clientInfo";
const invalid = { code: -32602, message: "Invalid params" };
const badRequest = { code: -32600, message: "Invalid request" };

type Id = string | number;
export type ProposalMode = boolean | WorkspaceFilter;
export type ProposalReply = {
  id: Id | null;
  error?: object;
  result?: object;
  proposal?:
    | ReturnType<typeof suggestionCall>["proposal"]
    | ReturnType<typeof desktopCall>["proposal"];
  lookup?: boolean;
};
export function proposalProtocol(
  busy: (id: Id) => boolean,
  cancel: (id: Id) => void,
  mode: ProposalMode = false,
) {
  const desktop = typeof mode === "function" ? mode : undefined;
  const tool = desktop ? desktopDraft : mode ? inventoryHint : suggestion;
  const role = desktop ? "drafts" : mode ? "recall" : "proposals";
  const name = "project_memory_" + role;
  const serverInfo = { name, version: "0.1.0" };
  const discovery = {
    capabilities: { tools: {} },
    instructions: tool.description,
  };
  let phase: "start" | "initializing" | "ready" | "modern" = "start";
  const used = new Set<Id>();
  return (frame: unknown): ProposalReply | undefined => {
    if (frame === undefined)
      return { id: null, error: { code: -32700, message: "Parse error" } };
    if (
      !record(frame) ||
      frame.jsonrpc !== "2.0" ||
      typeof frame.method !== "string" ||
      !frame.method.trim()
    )
      return { id: null, error: badRequest };
    const { id, method, params = {} } = frame;
    if (!only(frame, "jsonrpc", "id", "method", "params"))
      return id === undefined ? undefined : { id: null, error: badRequest };
    if (id === undefined) {
      if (
        !record(params) ||
        (params._meta !== undefined && !record(params._meta))
      )
        return;
      if (
        method === "notifications/initialized" &&
        phase === "initializing" &&
        only(params, "_meta")
      )
        phase = "ready";
      if (
        method === "notifications/cancelled" &&
        only(params, "requestId", "reason", "_meta") &&
        (params.reason === undefined || typeof params.reason === "string") &&
        requestId(params.requestId)
      )
        cancel(params.requestId);
      return;
    }
    if (!requestId(id) || busy(id) || used.has(id))
      return { id: null, error: badRequest };
    const fail = { id, error: invalid };
    if (phase === "initializing" || phase === "ready") {
      if (used.size >= 4096) throw Error();
      used.add(id);
    }
    if (!record(params)) return fail;
    const { _meta: meta = {} } = params;
    if (!record(meta)) return fail;

    if (method === "initialize" && phase === "start") {
      if (
        !only(
          params,
          "_meta",
          "protocolVersion",
          "clientInfo",
          "capabilities",
        ) ||
        !version(params.protocolVersion) ||
        !client(params.clientInfo) ||
        !capabilities(params.capabilities) ||
        versionKey in meta ||
        capabilitiesKey in meta
      )
        return fail;
      phase = "initializing";
      used.add(id);
      return {
        id,
        result: { ...discovery, protocolVersion: legacy, serverInfo },
      };
    }
    if (phase === "start" || phase === "modern") {
      const requested = meta[versionKey];
      if (
        !version(requested) ||
        !capabilities(meta[capabilitiesKey]) ||
        (infoKey in meta && !client(meta[infoKey]))
      )
        return fail;
      if (requested !== modern)
        return {
          id,
          error: {
            code: -32022,
            message: "Unsupported protocol version",
            data: { supported: supportedVersions, requested },
          },
        };
      phase = "modern";
    } else {
      if (versionKey in meta || capabilitiesKey in meta) return fail;
      if (method === "ping" && only(params, "_meta")) return { id, result: {} };
      if (phase !== "ready") return fail;
    }
    const complete =
      phase === "modern"
        ? {
            resultType: "complete",
            _meta: { "io.modelcontextprotocol/serverInfo": serverInfo },
          }
        : {};
    const listing =
      phase === "modern"
        ? { ...complete, ttlMs: 0, cacheScope: "private" }
        : {};
    if (method === "server/discover" && phase === "modern")
      return only(params, "_meta")
        ? { id, result: { ...listing, ...discovery, supportedVersions } }
        : fail;
    if (method === "tools/list")
      return only(params, "_meta")
        ? { id, result: { ...listing, tools: [tool] } }
        : fail;
    if (method === "tools/call") {
      if (
        !only(params, "_meta", "name", "arguments") ||
        params.name !== tool.name
      )
        return fail;
      if (desktop)
        return {
          id,
          ...desktopCall(params.arguments, complete, desktop(meta)),
        };
      if (!mode) return { id, ...suggestionCall(params.arguments, complete) };
      const { arguments: args = {} } = params;
      if (!record(args) || !only(args)) return fail;
      return {
        id,
        lookup: true,
        result: { ...complete, ...hintContent(false) },
      };
    }
    return { id, error: { code: -32601, message: "Method not found" } };
  };
}
