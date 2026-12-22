import { randomUUID } from "node:crypto";
import type { TestContext } from "node:test";
import { fixture } from "../../../fixture.ts";
import { access } from "../../../../server/store/access.ts";
import {
  learningEpoch,
  setLearning,
} from "../../../../server/projects/learning.ts";
import type { ProposalHost } from "../../../../server/lessons/inbox/scope.ts";
import type { ProposalOrigin } from "../../../../server/projects/proposal-writers.ts";

export function inboxFixture(t: TestContext) {
  const f = fixture(t, false);
  const { home, repo } = f;
  const { project, tree, root, revision } = repo;
  const epoch = access(home, project, (s) => {
    setLearning(s, project, true);
    return learningEpoch(s, project)!;
  });
  const writer = {
    tree,
    root,
    agent: "claude",
    provider: "fixture",
    stamp: randomUUID(),
  };
  const origin: ProposalOrigin = { home, project, epoch, revision, ...writer };
  const host: ProposalHost = {
    current: () => origin,
    initial: () => ({ home, project, epoch, writers: [writer] }),
  };
  const raw = {
    version: 1,
    operation: "import",
    symptom: "incomplete-result",
    problem: "Read only the first page",
    fix: "Follow every continuation marker",
    check: "Reconciled source and target counts",
  };
  return { ...f, origin, host, raw };
}
