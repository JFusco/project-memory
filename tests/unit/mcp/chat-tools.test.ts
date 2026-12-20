import { test } from "node:test";
import assert from "node:assert/strict";
import { chatTools, manualTools, tools } from "../../../server/mcp/tools.ts";
import { respond } from "../../../server/mcp/serve.ts";
import { setup } from "../sessions/chat.ts";

test("only the approved chat catalog explains the first choice and update", () => {
  const list = (catalog: typeof tools) => {
    const reply = respond(
      { id: 1, method: "tools/list" },
      () => assert.fail("dispatch during discovery"),
      catalog,
    );
    assert.ok(
      reply &&
        "result" in reply &&
        "tools" in reply.result &&
        reply.result.tools,
    );
    return reply.result.tools;
  };
  const [discover, choose, save] = list(chatTools);
  assert.match(discover.description, /new work.*choose_task/);
  assert.match(
    choose.inputSchema.properties.choice.description ?? "",
    /start value/,
  );
  assert.match(save.description, /design decision.*read-only/);
  assert.match(
    save.inputSchema.properties.title.description ?? "",
    /first save/,
  );
  assert.deepEqual(save.inputSchema.required, ["receipt", "next"]);
  const fields = save.inputSchema.properties;
  assert.equal(fields.title.maxLength, 56);
  assert.equal(fields.receipt.maxLength, undefined);
  for (const name of [
    "decision",
    "failed",
    "evidence",
    "verification",
    "question",
    "next",
  ])
    assert.equal(fields[name].maxLength, 500);
  for (const catalog of [tools, manualTools]) {
    const listed = list(catalog);
    assert.doesNotMatch(
      JSON.stringify(listed),
      /choose_task|autosave|list_tasks/,
    );
    for (const tool of listed) {
      for (const property of Object.values(tool.inputSchema.properties)) {
        assert.deepEqual(property, { type: "string" });
      }
    }
  }
});

test("an unrelated decision uses start, then the receipt, without inheriting the sole title", (t) => {
  const { open, seed, snapshot } = setup(t);
  seed("Search ranking");
  const before = snapshot();
  const { session } = open("claude");
  const call = (name: string, args: Record<string, string> = {}) => {
    const reply = respond(
      { method: "tools/call", id: 1, params: { name, arguments: args } },
      session.call,
      chatTools,
    );
    if (
      !reply ||
      !("result" in reply) ||
      !("content" in reply.result) ||
      !reply.result.content
    )
      return null;
    return JSON.parse(reply.result.content[0].text);
  };
  const offer = call("list_tasks");
  assert.equal(offer.complete, true);
  assert.equal(offer.choices.length, 1);
  assert.equal(
    call("autosave", { receipt: offer.start, next: "No binding" }),
    null,
  );
  const fresh = call("choose_task", { choice: offer.start });
  assert.equal(fresh.handoff, null);
  assert.deepEqual(snapshot(), before);
  const update = {
    receipt: fresh.receipt,
    decision: "Group filters by category",
    next: "Check keyboard access",
  };
  assert.equal(call("autosave", update), null);
  const limit = "Short note".padEnd(500, ".");
  const longest = "Testing ".repeat(6) + "examples";
  assert.equal(longest.length, 56);
  assert.equal(call("autosave", { ...update, title: longest + "s" }), null);
  assert.equal(
    call("autosave", {
      ...update,
      title: "Search filters",
      decision: limit + ".",
    }),
    null,
  );
  assert.deepEqual(snapshot(), before);
  assert.equal(
    call("autosave", { ...update, title: longest, decision: limit }).saved,
    true,
  );
  const after = snapshot();
  assert.equal(after.length, 2);
  assert.deepEqual(
    after.find((r) => r.task === before[0].task),
    before[0],
  );
});
