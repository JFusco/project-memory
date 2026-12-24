import assert from "node:assert/strict";
import { createRequire, registerHooks } from "node:module";
import { test } from "node:test";
import { isProposal } from "../../../server/agents/proposal-command.ts";
import { draftWorkspace } from "../../../server/agents/codex/draft-workspace.ts";
import { proposalProtocol } from "../../../server/mcp/proposal-protocol.ts";
import { draftSchema } from "../../../server/lessons/contract.ts";
import { call } from "../agents/codex/demo-call.ts";
import { draft, meta, request } from "./proposal-pipe.ts";

// This file runs in a fresh test process. Check startup work directly rather
// than asserting a hardware-dependent millisecond threshold.
test("Desktop lists the tool before loading the validator and checks the first call", (t) => {
  const require = createRequire(import.meta.url);
  const library = require.resolve("ajv/dist/2020.js");
  assert.equal(isProposal("desktop-drafts"), true);
  const handle = proposalProtocol(
    () => false,
    () => {},
    draftWorkspace,
  );
  const discover = handle(request(1, "server/discover"));
  assert.ok(discover?.result);
  const listing = handle(request(2, "tools/list"));
  assert.equal(listing?.proposal, undefined);
  assert.match(JSON.stringify(listing?.result), /"name":"prepare_lesson"/);
  assert.equal(require.cache[library] !== undefined, false);

  const name = "prepare_lesson";
  const _meta = { ...meta, ...call(name).params._meta };
  const prepare = (id: number, args: unknown) =>
    handle(request(id, "tools/call", { name, arguments: args, _meta }));

  // A missing packaged dependency is a startup error, not bad user data.
  const failure = new Error("Missing packaged validator");
  const loader = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === "ajv/dist/2020.js") throw failure;
      return next(specifier, context);
    },
  });
  try {
    assert.throws(
      () => prepare(3, draft),
      (error) => error === failure,
    );
  } finally {
    loader.deregister();
  }

  // A reference to an advertised enum must not loosen the actual contract.
  const operations = draftSchema.properties.operation.enum;
  const original = [...operations];
  t.after(() => {
    Object.assign(operations, original);
  });
  Object.assign(operations, { 0: "unexpected" });
  assert.equal(
    prepare(4, { ...draft, operation: "unexpected" })?.proposal,
    undefined,
  );
  assert.ok(require.cache[library]);
  assert.ok(prepare(5, { ...draft, operation: "import" })?.proposal);
  assert.equal(prepare(6, { ...draft, check: "" })?.proposal, undefined);
});
