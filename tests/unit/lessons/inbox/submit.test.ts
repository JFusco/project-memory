import test from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { inboxFixture } from "./fixture.ts";
import { submitProposal } from "../../../../server/lessons/inbox/submit.ts";
import { previewInbox } from "../../../../server/lessons/inbox/preview.ts";
import { identity } from "../../../../server/projects/identity.ts";
import { configure } from "../../../../server/projects/configure.ts";
import {
  setLearning,
  learningEpoch,
} from "../../../../server/projects/learning.ts";
import { access } from "../../../../server/store/access.ts";
import { read } from "../../../../server/store/read.ts";
import { hasInbox } from "../../../../server/store/inbox.ts";

test("invalid input, missing attestation or stale approval cannot install an inbox", (t) => {
  const { home, origin, raw, host } = inboxFixture(t);
  const reject = "unavailable";
  const changed = { ...origin, revision: "1".repeat(40) };
  let currentCalls = 0;
  assert.equal(
    submitProposal(
      origin,
      { ...raw, token: "mine" },
      {
        ...host,
        current: () => {
          currentCalls++;
          return origin;
        },
      },
    ),
    reject,
  );
  assert.equal(currentCalls, 0);
  assert.equal(
    submitProposal(changed, raw, { ...host, current: () => changed }),
    reject,
  );
  for (const current of [
    undefined,
    { ...origin, stamp: "" },
    { ...origin, provider: "other" },
    { ...origin, agent: "codex" },
    { ...origin, home: home + "-other" },
  ])
    assert.equal(
      submitProposal(origin, raw, { ...host, current: () => current }),
      reject,
    );
  for (const initial of [
    undefined,
    { ...host.initial()!, epoch: randomUUID() },
    { ...host.initial()!, writers: [] },
  ]) {
    assert.equal(
      submitProposal(origin, raw, { ...host, initial: () => initial }),
      reject,
    );
  }
  assert.equal(
    read(home, origin.project, (s) => hasInbox(s.db)),
    false,
  );
  assert.equal(submitProposal(origin, raw, host), "accepted");
});

test("an equivalent later report keeps its token, age, revision and candidate quota", (t) => {
  const { home, repo, origin, raw, host, git } = inboxFixture(t);
  const before = Date.now();
  const state = () =>
    read(home, repo.project, (s) =>
      s.db
        .prepare(
          "SELECT token,created,revision,used FROM lesson_pending,lesson_policy",
        )
        .all(),
    );
  assert.equal(
    submitProposal(origin, raw, host, () => before),
    "accepted",
  );
  const [saved] = state();
  assert.equal(saved.used, 0);
  assert.equal(saved.created, before);
  assert.equal(saved.revision, repo.revision);
  git("-C", repo.root, "commit", "--allow-empty", "-qm", "Second revision");
  const next = { ...origin, revision: identity(repo.root).revision };
  assert.notEqual(origin.revision, next.revision);
  assert.equal(submitProposal(origin, raw, host), "unavailable");
  const live = {
    current: () => next,
    initial: () => assert.fail("cannot bootstrap twice"),
  };
  assert.equal(
    submitProposal(
      next,
      { ...raw, problem: raw.problem.toUpperCase() },
      live,
      () => before + 4000,
    ),
    "accepted",
  );
  assert.deepEqual(state(), [saved]);
});

test("a selected saved home never falls back to another eligible folder", (t) => {
  const { home, root, origin, raw, repo, host } = inboxFixture(t);
  const other = join(root, "other");
  const missing = join(root, "missing");
  const foreign = { ...origin, home: missing };
  assert.equal(
    submitProposal(foreign, raw, { ...host, current: () => foreign }),
    "unavailable",
  );
  assert.ok(!existsSync(missing));
  configure(other, repo);
  const epoch = access(other, repo.project, (s) => {
    setLearning(s, repo.project, true);
    return learningEpoch(s, repo.project)!;
  });
  const alternate = { ...origin, home: other, epoch };
  assert.equal(submitProposal(alternate, raw, host), "unavailable");
  assert.equal(
    submitProposal(alternate, raw, {
      current: () => alternate,
      initial: () => ({ ...host.initial()!, home: other, epoch }),
    }),
    "accepted",
  );
  assert.equal(previewInbox(alternate)?.pending.length, 1);
  assert.deepEqual(previewInbox(origin)?.pending, []);
  assert.equal(
    read(home, repo.project, (s) => hasInbox(s.db)),
    false,
  );
  assert.equal(submitProposal(origin, raw, host), "accepted");
  assert.notEqual(
    previewInbox(origin)?.pending[0].token,
    previewInbox(alternate)?.pending[0].token,
  );
});
