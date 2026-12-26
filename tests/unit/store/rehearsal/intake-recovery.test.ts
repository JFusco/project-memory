import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { connectWriter } from "../../../../server/lessons/inbox/delivery.ts";
import {
  encodeRoster,
  registrations,
} from "../../../../server/projects/proposal-registry.ts";
import { withRoster } from "../../../../server/store/proposal-roster.ts";
import { read } from "../../../../server/store/read.ts";
import { seed } from "./fixture.ts";
import { capture, restore } from "./generation.ts";

function lessons(home: string, project: string) {
  return read(home, project, ({ db }) => ({
    pending: db.prepare("SELECT * FROM lesson_pending").all(),
    reviewed: db.prepare("SELECT * FROM lesson_saved").all(),
  }));
}

test("an unrelated enrollment preserves paused retention and original lessons across restart and recovery", async (t) => {
  const { root, sources, inbox } = await seed(t);
  const { directory, repo, home, builds } = inbox;
  const original = lessons(home, repo.project);
  assert.equal(original.pending.length, 1);
  assert.equal(original.pending[0].problem, inbox.pending.problem);
  assert.equal(original.reviewed.length, 1);
  assert.equal(original.reviewed[0].fix, inbox.fix);
  const intake = {
    generation: randomUUID(),
    paused: true,
    retention: { group: randomUUID(), audience: "terminal" as const },
  };
  const paused = withRoster(directory, true, (lock) => {
    const entries = registrations(lock.body);
    const [writer] = entries[0].writers;
    assert.equal(writer.route, "claude");
    writer.intake = intake;
    lock.publish(encodeRoster(entries));
    return writer;
  });
  inbox.change("apply", ["grok"]);
  const installed = execFileSync(
    process.execPath,
    [
      "--disable-warning=ExperimentalWarning",
      "--input-type=module",
      "-e",
      `import assert from "node:assert/strict";
       import { connectWriter } from "./server/lessons/inbox/delivery.ts";
       import { readRoster } from "./server/store/proposal-roster.ts";
       const [, directory, checkout, claude, grok] = process.argv;
       assert.throws(
         () => connectWriter(directory, checkout, "claude", claude),
         /Writer unavailable/,
       );
       connectWriter(directory, checkout, "grok", grok);
       process.stdout.write(readRoster(directory, body => body));`,
      directory,
      repo.root,
      builds.claude,
      builds.grok,
    ],
    {
      cwd: new URL("../../../../", import.meta.url),
      env: { PATH: process.env.PATH, HOME: root },
      encoding: "utf8",
      timeout: 15000,
    },
  );
  const [entry] = registrations(installed);
  assert.deepEqual(
    entry.writers.find((w) => w.route === "claude"),
    paused,
  );
  assert.deepEqual(lessons(home, repo.project), original);

  const snapshot = await capture(sources, join(root, "snapshot"));
  const restored = await restore(snapshot, join(root, "restored"));
  const file = restored.find((r) => r.role === "roster")!.file;
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    assert.equal(db.prepare("SELECT body FROM roster").get()?.body, installed);
  } finally {
    db.close();
  }
  // The unpaused peer isolates the physical installation check from Pause.
  assert.throws(
    () => connectWriter(dirname(file), repo.root, "grok", builds.grok),
    /Roster unavailable/,
  );
  const project = restored.find((r) => r.project === repo.project)!;
  assert.deepEqual(lessons(dirname(project.file), repo.project), original);
});
