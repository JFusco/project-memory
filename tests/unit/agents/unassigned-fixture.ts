import type { TestContext } from "node:test";
import { randomUUID } from "node:crypto";
import { lessonDestination } from "../../../server/agents/lesson-selection.ts";
import { read } from "../../../server/store/read.ts";
import { reviewUnassigned } from "../../../server/agents/unassigned-review.ts";
import { enrollment } from "../projects/proposal-fixture.ts";

export function unassigned(t: TestContext) {
  const f = enrollment(t);
  const { repo, home, directory, raw } = f;
  const selected = { checkout: repo.root, source: home };
  const { operation, symptom, problem, fix, check } = raw;
  const save = { action: "save", operation, symptom, problem, fix, check };
  const propose = (draft = raw) => {
    const target = lessonDestination(selected);
    const { destinationId } = read(home, repo.project, target.confirm);
    return {
      destinationId,
      revision: target.repo.revision,
      created: Date.now(),
      ref: randomUUID(),
      draft,
    };
  };
  const decide = (
    offer: ReturnType<typeof propose>,
    choice: unknown = save,
    accept = () => true,
  ) =>
    reviewUnassigned(selected, offer, {
      present: () => choice,
      installation: () => directory,
      current: () => true,
      live: () => true,
      accept,
    });
  return { ...f, selected, save, propose, decide };
}
