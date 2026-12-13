import { test } from "node:test";
import assert from "node:assert/strict";
import { respond } from "../../../server/mcp/serve.ts";
test("agent cannot switch project, forget records or edit policy", () => {
  for (const [name, args] of [
    ["history", { project: "other" }],
    ["forget", {}],
    ["disable", {}],
    ["claim", {}],
  ]) {
    let ran = false;
    const result = respond(
      { id: 1, method: "tools/call", params: { name, arguments: args } },
      () => {
        ran = true;
      },
    );
    assert.equal(ran, false);
    assert.ok(result && "error" in result);
  }
});
