import type { TestContext } from "node:test";
import { rule } from "../../lessons/proof.ts";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { terminal } from "../../../../server/agents/codex/terminal.ts";
import { setPermission } from "../../../../server/projects/grants.ts";
import { setLearning } from "../../../../server/projects/learning.ts";
import { setup } from "../../sessions/chat.ts";

export function session(t: TestContext) {
  const p = setup(t);
  const { repo, home } = p;
  const grant = (state: boolean) =>
    p.store((s) =>
      setPermission(s, { ...repo, agent: "codex", provider: "openai" }, state),
    );
  const learn = (state: boolean) =>
    p.store((s) => setLearning(s, repo.project, state));
  const prepare = () => terminal(home, repo, () => [rule]);
  function client() {
    const peer = spawn(process.execPath, ["-e", "process.stdin.resume()"], {
      cwd: repo.root,
      env: {},
    });
    t.after(async () => {
      if (peer.exitCode === null && peer.signalCode === null) {
        const wait = once(peer, "exit");
        peer.kill();
        await wait;
      }
    });
    const proof = {
      agent: "codex",
      provider: "openai",
      native: String(randomUUID()),
      mode: "interactive",
      role: "primary",
      model: "test",
      cwd: repo.root,
      turn: "first",
    };
    const inspect = () => proof;
    function frame(tool = "list_tasks", args: unknown = {}, id = 1) {
      return JSON.stringify({
        id,
        method: "item/tool/call",
        params: {
          threadId: proof.native,
          turnId: proof.turn,
          callId: "call-" + id,
          namespace: null,
          tool,
          arguments: args,
        },
      });
    }
    return { peer, proof, inspect, frame };
  }
  return { grant, learn, prepare, client };
}
