import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { copyFileSync } from "node:fs";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { submitProposal } from "../../../../server/lessons/inbox/submit.ts";
import { approveShare } from "../../../../server/lessons/sharing/review.ts";
import { localReview } from "../../../../server/sessions/local-review.ts";
import { initializeProvenance } from "../../../../server/store/provenance.ts";
import { proofFixture, rule } from "../../lessons/proof.ts";
import { project } from "../../lessons/sharing/fixture.ts";

export const example = {
  version: 1,
  operation: "test",
  symptom: "incomplete-result",
  problem: "Nested test files were absent",
  fix: "Select test files recursively",
  check: "Compared selected files with the full inventory",
};

function draft(p: ReturnType<typeof proofFixture>, variant: string) {
  if (variant === "grant") {
    const author = p.open("claude");
    const choice = author
      .list()
      .choices.find((c) => c.title === "Batch imports")!;
    const { receipt } = author.choose(choice.choice);
    assert.ok(
      author.save(receipt, "Compare the remaining rows").reviewRequired,
    );
    author.close();
  }
  if (variant === "local") {
    const review = localReview(p.home, p.repo, Date.now);
    try {
      const selected = review.select(review.labels.indexOf("Batch imports"));
      const write = selected.progress(() => true);
      assert.ok(write({ next: "Review the import totals" }, () => true));
    } finally {
      review.close();
    }
  }
}

export function originProject(t: TestContext) {
  const p = proofFixture(t);
  const { home, repo, root } = p;
  const { tree, root: checkout, revision } = repo;
  const epoch = p.context.epoch!;
  const writer = {
    tree,
    root: checkout,
    agent: "claude",
    provider: "fixture",
    stamp: randomUUID(),
  };
  const scope = { home, project: repo.project, epoch, revision, ...writer };
  const host = {
    current: () => scope,
    initial: () => ({ home, project: repo.project, epoch, writers: [writer] }),
  };
  const early = Date.now() - 1000;
  const older = { ...example, problem: "The final test file was missing" };
  assert.equal(
    submitProposal(scope, older, host, () => early),
    "accepted",
  );
  assert.equal(submitProposal(scope, example, host), "accepted");
  assert.equal(p.submit(), "candidate");

  // Copy only closed synthetic files, returning each to its original path.
  const file = join(home, repo.project + ".sqlite");
  const template = (v: number) => join(root, "version-" + v);
  copyFileSync(file, template(8));
  assert.equal(p.verify(), "verified");
  copyFileSync(file, template(9));
  const to = project(proofFixture(t));
  assert.ok(
    approveShare(
      {
        from: project(p),
        to,
        source: p.source,
        rule,
        version: 1,
        text: "Reconcile paginated imports against the source total.",
      },
      () => true,
    ),
  );
  copyFileSync(file, template(10));
  function restore(version: number, variant: string) {
    copyFileSync(template(version >= 11 ? version - 3 : version), file);
    if (version >= 11) p.store(({ db }) => initializeProvenance(db));
    draft(p, variant);
  }
  return { p, scope, restore, end: early + 30 * 86400000 };
}
