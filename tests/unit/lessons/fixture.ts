import type { TestContext } from "node:test";
import { setup } from "../sessions/chat.ts";
import { access, type Store } from "../../../server/store/access.ts";
import { permission } from "../../../server/projects/grants.ts";
import {
  learningEpoch,
  setLearning,
} from "../../../server/projects/learning.ts";
import { recordCandidate } from "../../../server/lessons/candidate.ts";
import type { Observation } from "../../../server/lessons/contract.ts";
import type { Source } from "../../../server/lessons/source.ts";
import { selection } from "../../../server/store/selection.ts";

export const example = {
  version: 1,
  trigger: "failure_resolved",
  attemptId: "d176cf7b-8d81-453f-8110-f4ae431764ab",
  operation: "import",
  symptom: "incomplete-result",
  failed: "Checked the first page only",
  resolution: "Read every page",
  reportedCheck: "Reconciled both batches",
} as const satisfies Observation;

export function candidateFixture(t: TestContext) {
  const p = setup(t);
  const { project } = p.repo;
  const at = <T>(now: number, fn: (s: Store) => T) =>
    access(p.home, project, fn, false, now);
  const opted = Date.now() - 5000;
  at(opted, (s) => setLearning(s, project, true));
  const agent = p.open();
  const first = agent.choose(agent.list().start);
  const note = {
    decision: example.resolution,
    failed: example.failed,
    verification: example.reportedCheck,
    next: "Check new imports",
  };
  const saved = agent.session.call("autosave", {
    receipt: first.receipt,
    title: "Batch imports",
    ...note,
  }) as { receipt: string };
  const task = agent.session.task!;
  const scope = { tree: p.repo.tree, task };
  const { epoch, grant, head } = p.store((s) => ({
    epoch: learningEpoch(s, project),
    grant: permission(s, agent.c),
    head: selection(s.db, scope),
  }));
  const context: Source = {
    owner: agent.c,
    task,
    version: head.version,
    grant,
    epoch,
  };
  const submit = (input: unknown = example, changes: Partial<Source> = {}) =>
    p.store(
      (s) => recordCandidate(s, { ...context, ...changes }, input).status,
    );
  const count = (s: Store) =>
    s.db.prepare("SELECT count(*) AS n FROM lesson_candidates").get()!.n;
  return {
    ...p,
    agent,
    first,
    note,
    saved,
    scope,
    at,
    context,
    submit,
    count,
    source: head.checkpoint!,
  };
}
