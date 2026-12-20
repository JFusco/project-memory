import assert from "node:assert/strict";
import { test } from "node:test";
import { desktopTitles } from "../../../../server/agents/cursor/reply.ts";
import { chat, connection } from "../../../../server/sessions/connection.ts";
import { setup } from "../../sessions/chat.ts";

import { sequence } from "./sequence.ts";
test("missing, conflicting or repeated evidence burns the attempt before discovery", (t) => {
  const { repo } = setup(t);
  const scope = connection(chat(repo, "cursor", "selected", "fixture"));
  let reads = 0;
  const list = () => ++reads;
  for (const [index, change] of [
    [0, { command: "other" }],
    [1, { mcp_server_name: "another" }],
    [2, { conversation_id: "neighbor" }],
    [1, { generation_id: "changed" }],
    [2, { tool_use_id: "" }],
    [2, { tool_name: "MCP:autosave" }],
    [2, { tool_input: { choice: "other" } }],
    [1, { model_id: "changed" }],
    [0, { workspace_roots: [repo.root, repo.root] }],
    [2, { cwd: "elsewhere" }],
    [2, { is_background_agent: true }],
    [2, { subagent_id: "worker" }],
    [2, { is_reviewer: true }],
    [2, { is_background: true }],
    [2, { agent_type: "reviewer" }],
    [0, { mode: "background" }],
    [0, { source: "automation" }],
    [1, { parent_session_id: "parent" }],
    [2, { non_interactive: true }],
    [1, { automation: true }],
    [0, { automation_id: "automation" }],
    [2, { is_headless: true }],
    [1, { is_automation: true }],
    [2, { is_non_interactive: true }],
    [0, { is_interactive: false }],
    [1, { interactive: false }],
    [2, { subagent_type: "worker" }],
    [2, { reviewer_id: "reviewer" }],
    [0, { session_source: "automation" }],
  ] as const) {
    const reply = desktopTitles(scope, list);
    const events = sequence(repo.root);
    for (const [i, proof] of events.entries()) {
      const event = { ...proof.event, ...(i === index ? change : {}) };
      assert.equal(
        reply(event, () => ({ ...proof, event })),
        undefined,
        JSON.stringify(change),
      );
    }
    for (const proof of events)
      assert.equal(
        reply(proof.event, () => proof),
        undefined,
      );
  }
  for (const order of [
    [1, 2],
    [0, 2],
    [0, 0, 1, 2],
    [0, 1, 1, 2],
  ]) {
    const events = sequence(repo.root);
    const reply = desktopTitles(scope, list);
    for (const i of order)
      assert.equal(
        reply(events[i].event, () => events[i]),
        undefined,
      );
  }
  assert.equal(reads, 0);
});

test("expired, unverified, or changed callbacks cannot supply titles", (t) => {
  const { repo } = setup(t);
  for (const failure of [
    "expired",
    "revoked",
    "unverified",
    "auto",
    "default",
    "switched",
    "copied",
    "client",
  ]) {
    let reads = 0,
      now = 0;
    const scope = connection(
      chat(
        repo,
        failure === "client" ? "grok" : "cursor",
        "selected",
        failure === "auto" ? "auto" : "fixture",
      ),
    );
    const reply = desktopTitles(
      scope,
      () => ++reads,
      () => now,
    );
    const events = sequence(repo.root);
    for (const [i, p] of events.entries()) {
      if (i === 2 && failure === "expired") now = 30000;
      const model = failure === "default" ? "default" : p.model;
      const call = failure === "switched" && i > 0 ? "new call" : p.call;
      const event = { ...p.event, model_id: model, tool_use_id: call };
      const proof = { ...p, event, model, call };
      function verify() {
        if (failure === "unverified" || (failure === "revoked" && reads))
          return;
        return failure === "copied" ? { ...proof, event: { ...event } } : proof;
      }
      assert.equal(reply(event, verify), undefined, failure);
    }
    assert.equal(reads, failure === "revoked" ? 1 : 0, failure);
  }
});

test("unresolved desktop labels cannot reach title discovery in either field", (t) => {
  const { repo } = setup(t);
  for (const agent of ["cursor", "grok-build"]) {
    for (const label of [
      "auto-smart",
      "Auto-Smart",
      "ROUTER",
      "default",
      "Auto",
      "unknown",
      "headless",
      "HeAdLeSs",
    ]) {
      for (const [provider, model] of [
        [label, "fixed"],
        ["fixture", " " + label + " "],
        ["fixture", label],
      ]) {
        const scope = connection(chat(repo, agent, "selected", provider));
        const reply = desktopTitles(scope, () =>
          assert.fail("unresolved recipient reached discovery"),
        );
        for (const p of sequence(repo.root)) {
          const event = { ...p.event, model_id: model };
          assert.equal(
            reply(event, () => ({ ...p, event, model })),
            undefined,
          );
        }
      }
    }
  }
});
