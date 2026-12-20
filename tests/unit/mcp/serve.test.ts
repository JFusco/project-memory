import { test } from "node:test";
import assert from "node:assert/strict";
import { respond } from "../../../server/mcp/serve.ts";
import { manualTools } from "../../../server/mcp/tools.ts";

test("manual and baseline startup keep their own instructions", (t) => {
  const message = { id: 1, method: "initialize", params: {} };
  const dispatch = t.mock.fn(() => "Approved baseline");
  const manual = respond(message, dispatch, manualTools);
  assert.ok(manual && "result" in manual && !("instructions" in manual.result));
  assert.equal(dispatch.mock.calls.length, 0);
  for (const restricted of [true, false]) {
    const init = respond(message, dispatch, restricted);
    assert.ok(init && "result" in init && "instructions" in init.result);
    assert.equal(init.result.instructions, "Approved baseline");
  }
  assert.deepEqual(
    dispatch.mock.calls.map((call) => call.arguments),
    [
      ["baseline", {}],
      ["baseline", {}],
    ],
  );
  const unavailable = respond(message, () => {
    throw Error();
  });
  assert.ok(
    unavailable &&
      "result" in unavailable &&
      !("instructions" in unavailable.result),
  );
});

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
