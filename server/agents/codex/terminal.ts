import { isDeepStrictEqual } from "node:util";
import { connect } from "../connection.ts";
import { permission } from "../../projects/grants.ts";
import { identity, type Identity } from "../../projects/identity.ts";
import { learningEpoch } from "../../projects/learning.ts";
import { read } from "../../store/read.ts";
import type { LessonHost } from "../../sessions/learning.ts";
import { learningTools } from "../../mcp/lessons.ts";
import { dynamicTools, registration } from "./dynamic-tools.ts";
import { validTurn } from "./pilot.ts";

type Peer = Parameters<typeof connect>[2];
type Submission = NonNullable<ReturnType<Parameters<typeof connect>[3]>> & {
  model: string;
  turn: string;
};

// Only a trusted supervisor can supply the current confirmed terminal
// submission. Its attestation must be independent of every dynamic tool call.
export function terminal(
  home: string,
  repo: Identity,
  rules: LessonHost["rules"],
) {
  const { project, root, tree } = repo;
  const recipient = { project, root, tree, agent: "codex", provider: "openai" };
  function approved() {
    const here = identity(root);
    if (here.project !== project || here.tree !== tree || here.root !== root)
      throw Error("Checkout changed");
    return read(home, project, (s) => {
      const stamp = permission(s, recipient),
        epoch = learningEpoch(s, project);
      if (!stamp || !epoch) throw Error("Terminal unavailable");
      return { stamp, epoch };
    });
  }
  const approval = approved();
  const prepared = registration();
  let opened = false;
  function open(peer: Peer, inspect: (peer: Peer) => Submission | undefined) {
    if (opened) throw Error("Already opened");
    opened = true;
    const first = inspect(peer);
    if (!first || !validTurn(first.model) || !validTurn(first.native))
      throw Error("Missing terminal submission");
    const { native, model } = first;
    const used = new Set<string>();
    const route = dynamicTools();
    let active: string | undefined;
    let closed = false;
    function stop(): never {
      closed = true;
      throw Error("Terminal unavailable");
    }
    function check() {
      if (closed || !isDeepStrictEqual(approval, approved())) stop();
    }
    function verify(source: Peer) {
      if (closed || peer !== source || !active) return;
      const current = inspect(source);
      if (
        current &&
        current.turn === active &&
        current.native === native &&
        current.model === model &&
        current.cwd === root &&
        current.mode === "interactive" &&
        current.role === "primary" &&
        current.agent === "codex" &&
        current.provider === "openai" &&
        !current.desktop
      )
        return current;
    }
    function begin(turn: string) {
      try {
        check();
        if (active || used.size >= 4096 || !validTurn(turn) || used.has(turn))
          stop();
        used.add(turn);
        active = turn;
        if (!verify(peer)) stop();
      } catch {
        stop();
      }
    }
    begin(first.turn);
    const link = connect(home, repo, peer, verify, undefined, {
      version: 1,
      rules,
    });
    const listed = link.request(peer, {
      id: 0,
      method: "tools/list",
      params: {},
    });
    if (
      !listed ||
      !("result" in listed) ||
      !isDeepStrictEqual(listed.result, { tools: learningTools }) ||
      !isDeepStrictEqual(
        prepared.dynamicTools,
        listed.result?.tools?.map((tool) => ({ type: "function", ...tool })),
      )
    )
      stop();
    check();
    function request(source: Peer, line: string) {
      try {
        if (source !== peer || !active || !verify(source)) return stop();
        check();
        const reply = route(line, native, active, (message) =>
          link.request(source, message),
        );
        if (!verify(source)) return stop();
        check();
        return reply;
      } catch {
        return stop();
      }
    }
    function end(turn: string) {
      if (closed || !active || active !== turn) stop();
      active = undefined;
    }
    return Object.freeze({
      request,
      begin,
      end,
      close: () => {
        closed = true;
      },
    });
  }
  return Object.freeze({ registration: prepared, open });
}
