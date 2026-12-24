import { identity } from "../../../server/projects/identity.ts";
import type { TestContext } from "node:test";
import { access, type Store } from "../../../server/store/access.ts";
import { permission, setPermission } from "../../../server/projects/grants.ts";
import {
  chat,
  connection,
  reserve,
} from "../../../server/sessions/connection.ts";
import { conversation } from "../../../server/sessions/conversation.ts";
import { localReview } from "../../../server/sessions/local-review.ts";
import { proposal } from "../../../server/sessions/proposal.ts";
import { fixture } from "../../fixture.ts";

export function setup(t: TestContext) {
  const project = fixture(t, false);
  const { repo, home } = project;
  const store = <T>(fn: (s: Store) => T) => access(home, repo.project, fn);
  function allow(agent: string, enabled = true) {
    store((s) =>
      setPermission(s, { ...repo, agent, provider: "fixture" }, enabled),
    );
  }
  allow("claude");
  allow("codex");
  let number = 0;
  function open(agent = "codex", live = () => {}) {
    const c = connection(chat(repo, agent, "chat-" + ++number, "fixture"));
    const stamp = store((s) => {
      reserve(s, c);
      return permission(s, c);
    });
    const session = conversation(home, c, stamp, live);
    const list = () =>
      session.call("list_tasks", {}) as {
        start: string;
        choices: { title: string; choice: string }[];
      };
    const choose = (choice: string) =>
      session.call("choose_task", { choice }) as {
        version: number;
        handoff: null | { next: string };
        receipt: string;
      };
    const save = (receipt: string, next: string, title?: string) =>
      session.call("autosave", { receipt, next, title }) as {
        version: number;
        saved: boolean;
        reviewRequired?: boolean;
        receipt: string;
      };
    return {
      c,
      session,
      list,
      choose,
      save,
      close: () => session.call("close_memory", {}),
    };
  }
  function seed(
    title = "Daily totals",
    next = "Count is 97",
    agent = "claude",
  ) {
    const a = open(agent);
    const selected = a.choose(a.list().start);
    a.save(selected.receipt, next, title);
    return a.session.task!;
  }
  function snapshot() {
    return store((s) =>
      s.db
        .prepare(
          `SELECT h.task,h.version,h.checkpoint,t.title,r.claimed
      FROM handoff_selection h JOIN handoff_titles t USING(tree,task)
      LEFT JOIN records r ON r.id=h.checkpoint ORDER BY t.title`,
        )
        .all(),
    );
  }
  function approve(next: string, label?: string) {
    const review = localReview(home, identity(repo.root), Date.now);
    const selected = review.select(label ? review.labels.indexOf(label) : 0);
    selected.save(proposal(selected.label, { next }), () => true);
  }
  return { ...project, store, open, seed, snapshot, allow, approve };
}
