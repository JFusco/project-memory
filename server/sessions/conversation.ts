import { skipped } from "../lessons/validate.ts";
import { attempt, type Probe } from "../lessons/evaluation/attempt.ts";
import type { Totals } from "../lessons/evaluation/totals.ts";
import { matches } from "../lessons/matches.ts";
import type { Learning } from "./learning.ts";
import { lessonCall } from "../lessons/call.ts";
import { randomUUID } from "node:crypto";
import { identity } from "../projects/identity.ts";
import { access, type Store } from "../store/access.ts";
import { retire, type Connection } from "./connection.ts";
import { authorize, offer } from "./offer.ts";
import { choose } from "./choose.ts";
import { autosave, type Binding } from "./autosave.ts";

export function conversation(
  home: string,
  c: Connection,
  stamp: string | undefined,
  live: () => void,
  learning?: Learning,
) {
  let pending: ReturnType<typeof offer> | undefined;
  let bound: Binding | undefined;
  let closed = false;
  let observation: ReturnType<typeof attempt>;
  let observed = false;
  let starting = false;
  let recalled = false;
  function close() {
    closed = true;
    observation?.close();
  }
  function context(selected: Binding) {
    if (!selected.task) throw Error("No selected task");
    return {
      owner: c,
      grant: stamp,
      epoch: learning?.epoch,
      task: selected.task,
      version: selected.version,
    };
  }
  function observe(totals: Totals, probe: Probe) {
    if (!learning || !bound?.task || closed || observed || starting || recalled)
      return;
    const previous = bound;
    const { host } = learning;
    const binding = context(previous);
    starting = true;
    try {
      const run = attempt(
        c.project,
        totals,
        probe,
        (query) => {
          const rules = host.rules();
          return transaction((s) => {
            if (
              bound !== previous ||
              host.version !== 1 ||
              host.share ||
              (starting && recalled)
            )
              return;
            return matches(s, binding, query, rules, true);
          });
        },
        () => {
          observation = undefined;
        },
      );
      if (!run) return;
      observed = true;
      if (closed || bound !== previous || recalled) {
        run.close();
        return;
      }
      observation = run;
      return run.controls;
    } catch {
      return;
    } finally {
      starting = false;
    }
  }

  // No asynchronous gap between the final permission check and commit.
  // A queued operation checks the live connection again under the lock.
  function transaction<T>(run: (s: Store) => T) {
    if (closed) throw Error("Memory closed");
    return access(home, c.project, (s) => {
      live();
      if (closed) throw Error("Memory closed");
      authorize(s, c, stamp, bound?.task);
      const value = run(s);
      live();
      if (closed) throw Error("Memory closed");
      return value;
    });
  }

  function call(action: string, input: Record<string, unknown>) {
    if (action === "close_memory") {
      try {
        transaction((s) => retire(s, c, bound?.task));
        return { closed: true };
      } finally {
        close();
      }
    }
    if (action === "list_tasks" && !pending && !bound) {
      pending = transaction((s) => offer(s, c, stamp));
      return pending.view;
    }
    if (
      learning &&
      bound?.task &&
      (action === "report_lesson" || action === "recall_lessons")
    ) {
      if (action === "report_lesson" && bound.reviewRequired)
        return transaction(() => skipped);
      if (action === "recall_lessons") recalled = true;
      const previous = bound;
      return lessonCall(
        home,
        context(previous),
        learning.host,
        action,
        input,
        () => {
          live();
          if (closed || bound !== previous) throw Error("Binding changed");
        },
        observation?.notice,
      );
    }
    const receipt = randomUUID();
    if (action === "choose_task" && !bound && pending) {
      const issued = pending;
      const { task, result } = transaction((s) =>
        choose(s, identity(c.root), c, issued, String(input.choice)),
      );
      bound = { task, version: result.version, receipt };
      return { ...result, receipt };
    }
    if (action === "autosave" && bound) {
      const previous = bound;
      const { task, result } = transaction((s) =>
        autosave(s, identity(c.root), c, previous, input),
      );
      bound = {
        task,
        version: result.version,
        receipt,
        reviewRequired: result.reviewRequired,
      };
      observation?.close();
      return { ...result, receipt };
    }
    throw Error("Invalid operation");
  }
  return {
    observe,
    close,
    get task() {
      return bound?.task ?? null;
    },
    available() {
      if (closed) throw Error("Memory closed");
      try {
        access(home, c.project, (s) => authorize(s, c, stamp, bound?.task));
      } catch (error) {
        close();
        throw error;
      }
    },
    call,
  };
}
