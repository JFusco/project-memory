import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { inboxCard } from "../../../../server/lessons/inbox/card.ts";
import { decideLesson } from "../../../../server/lessons/inbox/decide.ts";
import {
  inventoryHintClaim,
  type InventoryClaim,
} from "../../../../server/lessons/inbox/provenance.ts";
import { connectInventoryRecall } from "../../../../server/lessons/inbox/recall.ts";
import { reviewTargets } from "../../../../server/lessons/inbox/review.ts";
import { saveReviewed } from "../../../../server/lessons/inbox/save.ts";
import { identity } from "../../../../server/projects/identity.ts";
import { access } from "../../../../server/store/access.ts";
import { storeFile } from "../../../../server/store/file.ts";
import { enrollment } from "../../projects/proposal-fixture.ts";

const yes = () => true;
const card = {
  operation: "test",
  symptom: "incomplete-result",
  problem: "Nested test files were absent",
  fix: "Select test files recursively",
  check: "Compared selected files with the full inventory",
};

export function recallFixture(t: TestContext) {
  const f = enrollment(t);
  const { builds, directory, git, repo, change, home, origin, connect } = f;
  const { root, project } = repo;
  const file = storeFile(home, project, false).file;
  mkdirSync(join(root, "tests/unit/sub"), { recursive: true });
  for (const name of ["one", "sub/two"])
    writeFileSync(
      join(root, "tests/unit", name + ".test.ts"),
      "throw Error('Never run');",
    );
  function commit(deep: boolean) {
    const pattern = "tests/unit/" + (deep ? "**/" : "") + "*.test.ts";
    writeFileSync(
      join(root, "package.json"),
      JSON.stringify({ scripts: { test: "node --test '" + pattern + "'" } }),
    );
    git("-C", root, "add", "tests", "package.json");
    git("-C", root, "commit", "-qm", "fixture");
  }
  commit(false);
  commit(true);
  const ask = (agent = "claude", build = builds[agent]) =>
    connectInventoryRecall(directory, root, agent, build);
  const beforeEnrollment = ask();
  change("apply", ["claude", "grok"]);
  // Seed a historical opt-in directly at the storage boundary. A new
  // decision can no longer grant automatic hints to this mixed group.
  function historicalGrokHint() {
    const raw = { version: 1, ...card };
    for (const writer of ["claude", "grok"]) connect(writer)(raw, yes, yes);
    const { revision } = identity(root);
    access(home, project, (s) => {
      const [{ item, group }] = reviewTargets(
        s,
        origin,
        revision,
        "pending",
        0,
      )!.targets;
      assert.deepEqual(item.agents, ["claude", "grok"]);
      const draft = inboxCard({ ...origin, revision }, raw)!;
      assert.ok(
        saveReviewed(s, origin, group!, draft.card, inventoryHintClaim),
      );
    });
  }
  function save(
    claim: InventoryClaim | undefined,
    writers = ["claude"],
    problem = card.problem,
  ) {
    for (const writer of writers)
      connect(writer)({ version: 1, ...card, problem }, yes, yes);
    const { revision } = identity(root);
    access(home, project, (s) => {
      const [{ item }] = reviewTargets(
        s,
        origin,
        revision,
        "pending",
        0,
      )!.targets;
      assert.equal(
        decideLesson(s, origin, revision, "pending", 0, item.ref, {
          action: "save",
          ...card,
          problem,
          claim,
        }),
        "done",
      );
    });
  }
  function forget() {
    const { revision } = identity(root);
    access(home, project, (s) => {
      const [{ item }] = reviewTargets(
        s,
        origin,
        revision,
        "saved",
        0,
      )!.targets;
      assert.equal(
        decideLesson(s, origin, revision, "saved", 0, item.ref, {
          action: "forget",
        }),
        "done",
      );
    });
  }
  return {
    ...f,
    file,
    commit,
    save,
    historicalGrokHint,
    forget,
    ask,
    beforeEnrollment,
  };
}
