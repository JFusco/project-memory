import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { connectReports } from "../../../../server/lessons/inbox/report-delivery.ts";
import { roster } from "../../../../server/projects/proposal-registry.ts";
import {
  activateRetention,
  prepareRetention,
  previewRetention,
} from "../../../../server/projects/retention-selection.ts";
import { readRoster } from "../../../../server/store/proposal-roster.ts";
import { read } from "../../../../server/store/read.ts";
import { seed } from "./fixture.ts";
import { capture, restore } from "./generation.ts";

function restart(directory: string) {
  return execFileSync(
    process.execPath,
    [
      "--disable-warning=ExperimentalWarning",
      "--input-type=module",
      "-e",
      `import { readRoster } from "./server/store/proposal-roster.ts";
       process.stdout.write(readRoster(process.argv[1], body => body));`,
      directory,
    ],
    {
      cwd: new URL("../../../../", import.meta.url),
      env: { PATH: process.env.PATH, HOME: dirname(directory) },
      encoding: "utf8",
      timeout: 15000,
    },
  );
}

test("recovery preserves an active report grant and a pending selection without restoring revoked authority", async (t) => {
  const { root, sources, inbox } = await seed(t);
  const { directory, builds, repo, change, home } = inbox;
  const checkout = repo.root;
  const yes = () => true;
  function prepare(agent: string) {
    const targets = [
      { checkout, agent, build: builds[agent], audience: "terminal" as const },
    ];
    const { token } = previewRetention(directory, targets);
    return prepareRetention(directory, targets, token, yes);
  }
  const bind = (agent: string, installation = directory) =>
    connectReports(
      installation,
      checkout,
      () => ({
        agent,
        checkout,
        build: builds[agent],
        channel: "retain",
        client: "terminal",
        foreground: true,
        excluded: false,
        primary: false,
      }),
      performance.now() + 5000,
    );
  const cards = (folder: string) =>
    read(folder, repo.project, ({ db }) => ({
      pending: db.prepare("SELECT * FROM lesson_pending").all(),
      saved: db.prepare("SELECT * FROM lesson_saved").all(),
    }));
  const original = cards(home);
  assert.equal(original.pending[0].problem, inbox.pending.problem);
  assert.equal(original.saved[0].fix, inbox.fix);

  builds.codex = "c".repeat(64);
  change("apply", ["codex"]);
  const first = prepare("codex");
  activateRetention(directory, first.pending, first.token, yes);
  const waiting = prepare("claude");
  assert.deepEqual(waiting.active, first.pending);
  assert.equal(waiting.pending.length, 1);
  const group = readRoster(directory, roster).retention;
  change("apply", ["grok"]);
  const installed = restart(directory);
  assert.deepEqual(roster(installed).retention, group);
  const send = bind("codex");
  assert.throws(() => bind("claude"), /Retention unavailable/);
  assert.deepEqual(cards(home), original);

  const snapshot = await capture(sources, join(root, "snapshot"));
  const copy = await restore(snapshot, join(root, "copy"));
  const file = copy.find((f) => f.role === "roster")!.file;
  const archived = new DatabaseSync(file, { readOnly: true });
  try {
    assert.equal(
      archived.prepare("SELECT body FROM roster").get()?.body,
      installed,
    );
  } finally {
    archived.close();
  }
  const project = copy.find((f) => f.project === repo.project)!;
  assert.deepEqual(cards(dirname(project.file)), original);
  assert.throws(() => bind("codex", dirname(file)), /Roster unavailable/);

  change("revoke", ["codex"]);
  change("apply", ["codex"]);
  const current = roster(restart(directory)).retention!;
  assert.deepEqual(current.active, []);
  assert.deepEqual(current.pending, waiting.pending);
  assert.deepEqual(
    current.selected.map((c) => c.stamp),
    waiting.pending,
  );
  inbox.connect("codex");
  assert.throws(() => bind("codex"), /Retention unavailable/);
  const { operation, symptom, problem, fix, check } = inbox.raw;
  assert.throws(
    () =>
      send(
        { operation, symptom, problem, fix, check },
        yes,
        performance.now() + 5000,
      ),
    /Retention unavailable/,
  );
  await assert.rejects(
    restore(snapshot, join(root, "obsolete")),
    /Stale originals/,
  );
  assert.deepEqual(cards(home), original);
});
