import { only, record, requestId } from "./proposal-frame.ts";
import type { DraftProposal } from "../lessons/contract.ts";
import { instructions, suggestion, suggestionCall } from "./suggestion.ts";

const modern = "2026-07-28",
  legacy = "2025-11-25";
const supportedVersions = [modern, legacy];
const versionKey = "io.modelcontextprotocol/protocolVersion";
const capabilitiesKey = "io.modelcontextprotocol/clientCapabilities";
const infoKey = "io.modelcontextprotocol/clientInfo";
const serverInfo = { name: "project_memory_proposals", version: "0.1.0" };
const discovery = { capabilities: { tools: {} }, instructions };
const invalid = { code: -32602, message: "Invalid params" };
const badRequest = { code: -32600, message: "Invalid request" };

type Id = string | number;
export type ProposalReply = {
  id: Id | null;
  error?: object;
  result?: object;
  proposal?: DraftProposal | null;
};
function version(v: unknown): v is string {
  return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
}
function client(v: unknown) {
  return (
    record(v) && typeof v.name === "string" && typeof v.version === "string"
  );
}
function capabilities(v: unknown) {
  if (!record(v) || !Object.values(v).every(record)) return false;
  if (
    record(v.roots) &&
    "listChanged" in v.roots &&
    typeof v.roots.listChanged !== "boolean"
  )
    return false;
  for (const key of ["experimental", "extensions", "sampling", "elicitation"]) {
    const option = v[key];
    if (record(option) && !Object.values(option).every(record)) return false;
  }
  return true;
}

export function proposalProtocol(
  busy: (id: Id) => boolean,
  cancel: (id: Id) => void,
) {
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
        ? { id, result: { ...listing, tools: [suggestion] } }
        : fail;
    if (method === "tools/call") {
      if (
        !only(params, "_meta", "name", "arguments") ||
        params.name !== suggestion.name
      )
        return fail;
      return { id, ...suggestionCall(params.arguments, complete) };
    }
    return { id, error: { code: -32601, message: "Method not found" } };
  };
}
