import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";
import { manageWriters } from "../../../server/projects/proposal-enrollment.ts";
import { setTerminalPause } from "../../../server/projects/terminal-pause.ts";
import { staging, yes } from "../lessons/desktop/fixture.ts";
import { candidateFixture } from "../lessons/fixture.ts";

test("a terminal pause leaves Desktop staging and the Mac review path available", async (t) => {
  const f = staging(t);
  const { directory, home, repo, builds, raw } = f;
  f.decide("enable");
  f.change("apply", ["claude"]);
  f.connect()(raw, yes, yes);
  const checkout = repo.root;
  setTerminalPause(
    directory,
    {
      home,
      checkout,
      builds,
      agent: "claude",
      paused: true,
      expected: f.status().token,
    },
    yes,
  );
  assert.throws(() => f.connect());
  const page = await reviewOnMac({
    action: "list",
    kind: "pending",
    checkout,
    source: home,
    page: 0,
  });
  assert.equal(page.data?.value.items.length, 1);
  f.sender()({ ...f.card, problem: "The next page was missing" });
  assert.deepEqual(
    f.inspect().rows.map((r) => r.state),
    ["draft"],
  );
});

test("a paused intake writer does not disable the same client's task learning", (t) => {
  const f = candidateFixture(t);
  try {
    const directory = join(f.root, "installation");
    mkdirSync(directory, { mode: 0o700 });
    const target = {
      home: f.home,
      checkout: f.repo.root,
      builds: { codex: "c".repeat(64) },
    };
    const preview = () =>
      manageWriters(
        directory,
        { ...target, action: "status", agents: [] },
        yes,
      );
    manageWriters(
      directory,
      {
        ...target,
        action: "apply",
        agents: ["codex"],
        expected: preview().token,
      },
      yes,
    );
    setTerminalPause(
      directory,
      { ...target, agent: "codex", paused: true, expected: preview().token },
      yes,
    );
    assert.equal(f.submit(), "candidate");
    assert.equal(f.store(f.count), 1);
  } finally {
    f.agent.close();
  }
});
