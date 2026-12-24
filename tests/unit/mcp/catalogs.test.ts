import { test } from "node:test";
import assert from "node:assert/strict";
import { chatTools, manualTools, tools } from "../../../server/mcp/tools.ts";

const note = [
  "decision",
  "failed",
  "evidence",
  "verification",
  "question",
  "next",
];

function contracts(catalog: typeof tools) {
  return catalog.map(({ name, inputSchema }) => {
    assert.equal(inputSchema.type, "object");
    assert.equal(inputSchema.additionalProperties, false);
    for (const field of Object.values(inputSchema.properties))
      assert.equal(field.type, "string");
    return [
      name,
      Object.keys(inputSchema.properties).sort(),
      [...inputSchema.required].sort(),
    ];
  });
}

test("baseline and manual clients retain separate, closed input schemas", () => {
  assert.deepEqual(contracts(tools), [
    ["baseline", [], []],
    ["history", ["kind", "query"], []],
    ["preview", ["id"], ["id"]],
    ["claim", ["id"], ["id"]],
    ["checkpoint", [...note].sort(), ["next"]],
  ]);
  assert.deepEqual(contracts(manualTools), [
    ["resume", [], []],
    ["save", [...note].sort(), ["next"]],
  ]);
});

test("the static chat catalog has no private context or manual tools", () => {
  assert.deepEqual(contracts(chatTools), [
    ["list_tasks", [], []],
    ["choose_task", ["choice"], ["choice"]],
    ["autosave", ["receipt", "title", ...note].sort(), ["next", "receipt"]],
    ["close_memory", [], []],
  ]);
  assert.doesNotMatch(
    JSON.stringify(chatTools),
    /[0-9a-f]{8}-[0-9a-f]{4}-|handoff:|grant|permission|PROJECT_MEMORY|\/Users\/|token/i,
  );
});
