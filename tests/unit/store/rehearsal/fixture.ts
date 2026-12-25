import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { operate } from "../../../../server/sessions/operate.ts";
import { access } from "../../../../server/store/access.ts";
import { read } from "../../../../server/store/read.ts";
import { queueFile } from "../../../../server/store/desktop-queue.ts";
import { proposed } from "../../agents/desktop-fixture.ts";
import { yes } from "../../lessons/desktop/fixture.ts";
import { sharing } from "../../lessons/sharing/fixture.ts";
import { draftProject } from "./draft-project.ts";
import type { Source } from "./generation.ts";

async function reviewedInbox(t: TestContext) {
  const f = await proposed(t);
  access(f.home, f.repo.project, (s) => operate(s, f.repo, f.key, "close", {}));
  const fix = "Keep reading until there is no continuation marker";
  const decision = await f.run(f.request, () => ({ ...f.save, fix }));
  assert.equal(decision.state, "saved");

  const desktop = { ...f.card, problem: "Only the second batch was returned" };
  f.time.now += 2_000;
  f.sender()(desktop);
  assert.deepEqual(
    f.inspect().rows.map((row) => row.state),
    ["saved", "draft"],
  );

  const pending = { ...f.raw, problem: "Rows dropped after the second page" };
  assert.deepEqual(f.change("apply", ["claude"]).active, ["claude"]);
  f.connect()(pending, yes, yes);
  assert.equal(f.stored().copies.length, 1);
  return { ...f, fix, pending, desktop };
}

// All submissions and decisions finish before the caller starts a backup.
// No fixture worker remains active or holds a connection across capture.
export async function seed(t: TestContext) {
  const inbox = await reviewedInbox(t);
  const proof = sharing(t);
  assert.equal(proof.approve(), true);
  assert.deepEqual(proof.read(), proof.expected);
  for (const project of [proof.a, proof.b]) {
    project.run("close");
    project.agent.close();
    project.reader.close();
  }
  const drafts = draftProject(t);
  const sources: Source[] = [inbox, proof.a, proof.b, drafts].map(
    ({ home, repo }) => {
      read(home, repo.project, ({ db }) => {
        assert.equal(
          db.prepare("SELECT 1 FROM sessions WHERE active<>0 LIMIT 1").get(),
          undefined,
        );
      });
      return {
        role: "project",
        project: repo.project,
        file: join(home, repo.project + ".sqlite"),
      };
    },
  );
  const roster = readdirSync(inbox.directory).filter((name) =>
    name.endsWith(".sqlite"),
  );
  assert.equal(roster.length, 1);
  sources.push(
    { role: "roster", file: join(inbox.directory, roster[0]) },
    { role: "queue", file: queueFile(inbox.directory).file },
  );
  return { root: inbox.root, sources, inbox, proof, drafts };
}
