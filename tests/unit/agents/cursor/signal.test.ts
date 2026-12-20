import assert from "node:assert/strict";
import { test } from "node:test";
import { desktopSignal } from "../../../../server/agents/cursor/signal.ts";

test("the shared signal only accepts empty discovery and always returns incomplete", () => {
  function request(method: string, params = {}) {
    return JSON.parse(JSON.stringify(desktopSignal({ id: 1, method, params })));
  }
  assert.equal(request("initialize").result.instructions, undefined);
  const { tools } = request("tools/list").result;
  assert.deepEqual(
    tools.map((t: { name: string }) => t.name),
    ["list_tasks"],
  );
  assert.deepEqual(tools[0].inputSchema.properties, {});
  const call = (name: string, input = {}) =>
    request("tools/call", { name, arguments: input });
  for (let chat = 0; chat < 2; chat++)
    assert.deepEqual(JSON.parse(call("list_tasks").result.content[0].text), {
      complete: false,
    });
  assert.ok(call("list_tasks", { chat: "test" }).error);
  for (const name of ["choose_task", "autosave", "resume", "history"])
    assert.ok(call(name).error);
});
