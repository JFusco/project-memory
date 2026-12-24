// Fresh packaged process. Observe resolution before loading the host.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const loads = [];
const missing = new Error("Missing packaged helper");
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.endsWith("/checks.cjs")) loads.push("checks");
    if (specifier.endsWith("/ucs2length.cjs")) {
      loads.push("helper");
      throw missing;
    }
    return next(specifier, context);
  },
});

const load = (file) => import(pathToFileURL(resolve("server", file)));
const { isProposal } = await load("agents/proposal-command.ts");
const { draftWorkspace } = await load("agents/codex/draft-workspace.ts");
const { proposalProtocol } = await load("mcp/proposal-protocol.ts");
const { draftProposal } = await load("lessons/validate.ts");
assert.equal(isProposal("desktop-drafts"), true);
const handle = proposalProtocol(
  () => false,
  () => {},
  draftWorkspace,
);
const _meta = {
  "io.modelcontextprotocol/protocolVersion": "2026-07-28",
  "io.modelcontextprotocol/clientCapabilities": {},
};
function request(id, method) {
  return handle({ jsonrpc: "2.0", id, method, params: { _meta } });
}
assert.ok(request(1, "server/discover")?.result);
assert.match(
  JSON.stringify(request(2, "tools/list")?.result),
  /"name":"prepare_lesson"/,
);
assert.deepEqual(loads, []);
assert.throws(
  () => draftProposal({}),
  (error) => error === missing,
);
assert.deepEqual(loads, ["checks", "helper"]);
