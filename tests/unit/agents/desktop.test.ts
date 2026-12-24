import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { test } from "node:test";
import { connect } from "../../../server/agents/connection.ts";
import { setup } from "../sessions/chat.ts";

const desktop = "codex-desktop";
const cli = "codex";

test("Desktop and CLI need separate grants for the same checkout and provider", (t) => {
  const p = setup(t);
  p.seed("Daily totals", "Previous count", cli);
  assert.throws(() => p.open(desktop).list(), /Permission unavailable/);
  p.allow(desktop);
  const client = p.open(desktop);
  const task = client.choose(client.list().choices[0].choice);
  assert.equal(task.handoff?.next, "Previous count");
  assert.equal(
    client.save(task.receipt, "Verified count").reviewRequired,
    true,
  );
  p.approve("Verified count");
  const terminal = p.open(cli);
  const resumed = terminal.choose(terminal.list().choices[0].choice);
  assert.equal(resumed.handoff?.next, "Verified count");

  p.allow(cli, false);
  assert.throws(() => terminal.save(resumed.receipt, "Lost access"));
  assert.throws(() => p.open(cli).list(), /Permission unavailable/);
  const live = p.open(desktop);
  assert.equal(live.list().choices.length, 1);
  p.allow(cli);
  p.allow(desktop, false);
  assert.throws(() => live.session.available());
  assert.equal(p.open(cli).list().choices.length, 1);
  assert.equal(p.snapshot()[0].version, 2);
  assert.throws(() => p.allow("unknown"));
  assert.throws(() => p.open("unknown"));
});

for (const [source, target] of [
  [desktop, cli],
  [cli, desktop],
]) {
  test(`moving from ${source} to ${target} cannot reopen the same thread`, async (t) => {
    const p = setup(t);
    p.allow(desktop);
    function launch(agent: string, native: string, provider = "fixture") {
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
        agent,
        provider,
        native,
        cwd: p.repo.root,
        role: "primary",
        mode: "interactive",
      };
      const channel = connect(p.home, p.repo, child, () => proof);
      const init = () => {
        const response = channel.request(child, {
          id: 1,
          method: "initialize",
          params: {},
        });
        return (
          response && "result" in response && "instructions" in response.result
        );
      };
      return { child, proof, init };
    }
    const original = launch(source, "shared");
    assert.ok(original.init());
    assert.throws(() => launch(target, "shared"), /UNIQUE/);
    assert.ok(original.init());
    original.proof.agent = target;
    assert.throws(original.init);
    original.proof.agent = source;
    assert.throws(original.init);
    const done = once(original.child, "exit");
    original.child.stdin.end();
    await done;
    assert.throws(launch(target, "shared").init, /Permission unavailable/);
    assert.throws(
      launch(target, "different", "other").init,
      /Permission unavailable/,
    );
    assert.ok(launch(target, "fresh").init());
  });
}
