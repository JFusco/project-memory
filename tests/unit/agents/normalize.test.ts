import assert from "node:assert/strict";
import test from "node:test";
import { normalize } from "../../../server/agents/normalize.ts";
import { digest } from "../../../server/projects/identity.ts";

test("desktop startup alone can fall back to the session ID", () => {
  const data = { session_id: "session", generation_id: "" };
  for (const agent of ["cursor", "grok-build"]) {
    const start = normalize(agent, "sessionStart", "start", data, true);
    assert.equal(start?.native, "session");
    assert.equal(normalize(agent, "stop", "stop", data, true), undefined);
    const stop = { session_id: "session", generation_id: "turn" };
    assert.equal(
      normalize(agent, "stop", "stop", stop, true)?.native,
      undefined,
    );
    assert.equal(
      normalize(
        agent,
        "stop",
        "stop",
        { ...stop, conversation_id: "chat" },
        true,
      )?.native,
      "chat",
    );
  }
});

test("a repeated prompt keeps its delivery identity within a turn", () => {
  const data = {
    session_id: "s",
    conversation_id: "c",
    turn_id: "t",
    prompt: "one",
  };
  const prompt = (extra = {}) =>
    normalize(
      "codex",
      "UserPromptSubmit",
      "prompt",
      { ...data, ...extra },
      true,
    );
  const first = prompt();
  assert.equal(first?.native, "s");
  assert.equal(
    first?.eventId,
    digest(JSON.stringify(["UserPromptSubmit", "t", null, "one"])),
  );
  assert.deepEqual(prompt(), first);
  assert.notEqual(prompt({ prompt: "two" })?.eventId, first?.eventId);
  for (const turn_id of ["", 1, "x".repeat(129)])
    assert.equal(prompt({ turn_id }), undefined);
});

test("unkeyed automatic stops are distinct and supplied tool IDs take precedence", () => {
  const stop = (automatic: boolean) =>
    normalize("codex", "Stop", "stop", {}, automatic)?.eventId;
  assert.notEqual(stop(true), stop(true));
  assert.equal(stop(false), digest(JSON.stringify(["Stop", null, null])));
  const tool = normalize(
    "codex",
    "PostToolUse",
    "tool",
    { tool_use_id: "call", event_id: "event" },
    true,
  );
  assert.equal(tool?.eventId, "call");
});
