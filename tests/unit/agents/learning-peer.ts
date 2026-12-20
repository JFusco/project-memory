import { once } from "node:events";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import type { TestContext } from "node:test";
import { consultation } from "../../../server/agents/consultation.ts";
import type { Totals } from "../../../server/lessons/evaluation/totals.ts";
import { connect } from "../../../server/agents/connection.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import type { LessonHost } from "../../../server/sessions/learning.ts";
import { setup } from "../sessions/chat.ts";
import { rule } from "../lessons/proof.ts";
import { example } from "../lessons/fixture.ts";

export const host: LessonHost = { version: 1, rules: () => [rule] };

export function lab(t: TestContext, p = setup(t)) {
  const opt = (enabled = true) =>
    p.store((s) => setLearning(s, p.repo.project, enabled));
  function open(agent = "codex", support?: LessonHost, counts?: Totals) {
    const peer = spawn(process.execPath, ["-e", "process.stdin.resume()"], {
      env: {},
      cwd: p.repo.root,
    });
    t.after(async () => {
      if (peer.exitCode === null && peer.signalCode === null) {
        const died = once(peer, "exit");
        peer.kill();
        await died;
      }
    });
    const proof = {
      agent,
      provider: "fixture",
      native: randomUUID(),
      cwd: p.repo.root,
      role: "primary",
      mode: "interactive",
    };
    const link = connect(p.home, p.repo, peer, () => proof, undefined, support);
    const pilot = counts && consultation(link, peer, counts);
    const send = pilot?.request ?? link.request.bind(link, peer);
    const request = (method: string, params: Record<string, unknown> = {}) => {
      const response = send({ method, id: 1, params });
      if (!response || !("result" in response)) throw Error("Rejected");
      return response.result;
    };
    function call(name: string, args: unknown = {}) {
      const value = request("tools/call", { name, arguments: args });
      if (!("content" in value) || !value.content) throw Error("No reply");
      return JSON.parse(value.content[0].text);
    }
    function tools() {
      const result = request("tools/list");
      if (!("tools" in result) || !result.tools) throw Error();
      return result.tools;
    }
    const fresh = () => {
      const list = call("list_tasks");
      return call("choose_task", { choice: list.start });
    };
    const save = (receipt: string) =>
      call("autosave", {
        receipt,
        title: "Batch totals",
        next: "Review the next batch",
        failed: example.failed,
        decision: example.resolution,
        verification: example.reportedCheck,
      });
    const observe = link.observe.bind(link, peer);
    return {
      call,
      request,
      tools,
      fresh,
      save,
      proof,
      observe,
      finish: pilot?.finish,
    };
  }
  return { p, opt, open };
}
