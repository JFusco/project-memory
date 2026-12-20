import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { test, type TestContext } from "node:test";
import { connect } from "../../../../server/agents/connection.ts";
import type { Invocation } from "../../../../server/agents/cursor/reply.ts";
import { setup } from "../../sessions/chat.ts";

import { sequence } from "./sequence.ts";
function launch(
  t: TestContext,
  p: ReturnType<typeof setup>,
  agent: string,
  native: string,
  desktopApproval = (proof: Invocation | undefined) => proof,
) {
  const child = spawn(process.execPath, ["-e", "process.stdin.resume()"], {
    cwd: p.repo.root,
    env: {},
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const done = once(child, "exit");
      child.kill();
      await done;
    }
  });
  const proof = {
    cwd: p.repo.root,
    agent,
    provider: "fixture",
    native,
    role: "primary",
    mode: "interactive",
    desktop: undefined as Invocation | undefined,
  };
  const channel = connect(p.home, p.repo, child, () => ({
    ...proof,
    desktop: desktopApproval(proof.desktop),
  }));
  const events = sequence(p.repo.root, native);
  function send(i: number) {
    proof.desktop = events[i];
    return channel.desktop(child, events[i].event);
  }
  return { send, proof, channel, child, events };
}

test("interleaved editor calls deliver only their own fresh title offers once", (t) => {
  const p = setup(t);
  p.seed();
  const prior = p.snapshot();
  p.allow("cursor");
  p.allow("grok-build");
  const a = launch(t, p, "cursor", "left");
  const b = launch(t, p, "grok-build", "right");
  for (const i of [0, 1]) {
    assert.equal(a.send(i), undefined);
    assert.equal(b.send(i), undefined);
  }
  function result(client: typeof a) {
    const text = client.send(2)!.updated_mcp_tool_output.content[0].text;
    const offer = JSON.parse(text);
    assert.equal(offer.complete, true);
    assert.equal(offer.choices[0].title, "Daily totals");
    assert.doesNotMatch(text, /Count is 97/);
    assert.equal(client.send(2), undefined);
    return offer.choices[0].choice;
  }
  assert.notEqual(result(b), result(a));
  assert.deepEqual(p.snapshot(), prior);
});

test("withdrawal, wrong peer, missing approval and worker changes stop delivery", (t) => {
  const p = setup(t);
  p.allow("cursor");
  const clients = ["revoked", "worker", "unverified", "other"].map((n) =>
    launch(t, p, "cursor", n),
  );
  for (const a of clients) {
    a.send(0);
    a.send(1);
  }
  const [a, b, c, d] = clients;
  b.proof.role = "worker";
  assert.throws(() => b.send(2), /Interactive/);
  assert.equal(c.channel.desktop(c.child, c.events[2].event), undefined);
  assert.throws(
    () => d.channel.desktop(a.child, d.events[2].event),
    /unavailable/,
  );
  p.allow("cursor", false);
  assert.throws(() => a.send(2), /Permission/);
});

test("desktop invocation approval must remain valid during title discovery", (t) => {
  const p = setup(t);
  p.seed();
  p.allow("cursor");
  for (const [name, check, change] of [
    ["before", 2, () => undefined],
    ["after", 3, () => undefined],
    ["changed", 3, (proof: Invocation) => ({ ...proof, command: "other" })],
    [
      "copied",
      2,
      (proof: Invocation) => ({ ...proof, event: { ...proof.event } }),
    ],
  ] as const) {
    let verifications = 0;
    const client = launch(t, p, "cursor", name, (proof) => {
      if (
        proof?.event.hook_event_name === "postToolUse" &&
        ++verifications === check
      )
        return change(proof);
      return proof;
    });
    assert.equal(client.send(0), undefined);
    assert.equal(client.send(1), undefined);
    assert.throws(() => client.send(2), /Desktop invocation unavailable/, name);
    assert.equal(verifications, check, name);
    assert.equal(client.send(2), undefined, name);
    client.proof.desktop = undefined;
    const result = client.channel.request(client.child, {
      id: 1,
      method: "tools/call",
      params: { name: "list_tasks", arguments: {} },
    });
    assert.ok(result && "result" in result, name);
  }
});
