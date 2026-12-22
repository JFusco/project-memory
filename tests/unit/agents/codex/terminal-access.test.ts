import assert from "node:assert/strict";
import { test } from "node:test";
import { renameSync } from "node:fs";
import { session } from "./terminal-peer.ts";

test("a different client, model, chat, role, turn or checkout ends access", (t) => {
  const { prepare, client, grant, learn } = session(t);
  grant(true);
  learn(true);
  for (const patch of [
    { agent: "codex-desktop" },
    { desktop: true },
    { model: "other" },
    { provider: "other" },
    { native: "other" },
    { mode: "automated" },
    { role: "worker" },
    { turn: "other" },
    { cwd: "/" },
  ]) {
    const { peer, proof, inspect, frame } = client();
    const link = prepare().open(peer, inspect);
    const original = { ...proof };
    Object.assign(proof, patch);
    assert.throws(() => link.request(peer, frame()), /Terminal unavailable/);
    Reflect.deleteProperty(proof, "desktop");
    Object.assign(proof, original);
    assert.throws(() => link.request(peer, frame()), /Terminal unavailable/);
  }
});

test("only the original peer can call during a confirmed turn", (t) => {
  const { client, grant, learn, prepare } = session(t);
  grant(true);
  learn(true);
  const other = client();
  const cases = ["peer", "end", "replay", "closed", "missing", "late"];
  for (const variant of cases) {
    const { peer, proof, inspect, frame } = client();
    const link = prepare().open(peer, inspect);
    if (variant === "replay") {
      const msg = frame();
      assert.ok(link.request(peer, msg).result.success);
      assert.throws(() => link.request(peer, msg));
    }
    if (variant === "closed") link.close();
    if (variant === "missing") peer.kill();
    if (variant === "end" || variant === "late") link.end(proof.turn);
    if (variant === "late") assert.throws(() => link.begin(proof.turn));
    assert.throws(() =>
      link.request(variant === "peer" ? other.peer : peer, frame()),
    );
  }
});

test("withdrawal or replacement of the checkout ends the active connection", (t) => {
  const { client, learn, grant, prepare } = session(t);
  grant(true);
  learn(true);
  for (const testCase of ["withdraw", "replace"]) {
    const { peer, proof, frame, inspect } = client();
    const link = prepare().open(peer, inspect);
    const git = proof.cwd + "/.git";
    if (testCase === "withdraw") learn(false);
    else renameSync(git, git + "-moved");
    try {
      assert.throws(() => link.request(peer, frame()), /Terminal unavailable/);
    } finally {
      if (testCase === "withdraw") learn(true);
      else renameSync(git + "-moved", git);
    }
    assert.throws(() => link.request(peer, frame()), /Terminal unavailable/);
  }
});
