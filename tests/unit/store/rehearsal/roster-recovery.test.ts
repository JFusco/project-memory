import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { connectWriter } from "../../../../server/lessons/inbox/delivery.ts";
import { registrations } from "../../../../server/projects/proposal-registry.ts";
import { readRoster } from "../../../../server/store/proposal-roster.ts";
import { read } from "../../../../server/store/read.ts";
import { writeFixtureRoster } from "../roster-fixture.ts";
import { seed } from "./fixture.ts";
import { capture, restore, type Source } from "./generation.ts";

// Read the archived body as historical evidence. Its checksum still belongs
// to the original installation and cannot be used to open a copied writer.
function archived(files: readonly Source[]) {
  const { file } = files.find((row) => row.role === "roster")!;
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    return db.prepare("SELECT body FROM roster WHERE id=1").get()?.body;
  } finally {
    db.close();
  }
}

function restart(directory: string) {
  return execFileSync(
    process.execPath,
    [
      "--disable-warning=ExperimentalWarning",
      "--input-type=module",
      "-e",
      `import { readRoster } from "./server/store/proposal-roster.ts";
     import { registrations } from "./server/projects/proposal-registry.ts";
     import { connectWriter } from "./server/lessons/inbox/delivery.ts";
     const directory = process.argv[1];
     const body = readRoster(directory, text => text);
     for (const {root, writers} of registrations(body)) {
       for (const {route, build} of writers) connectWriter(directory, root, route, build);
     }
     process.stdout.write(body);`,
      directory,
    ],
    {
      cwd: new URL("../../../../", import.meta.url),
      encoding: "utf8",
      env: { PATH: process.env.PATH, HOME: dirname(directory) },
      timeout: 15000,
    },
  );
}

test("a writer change survives restart and coordinated recovery without authorizing the copy", async (t) => {
  const { root, sources, inbox } = await seed(t);
  const { directory, change, builds, repo, stored } = inbox;
  const [original] = readRoster(directory, registrations);
  assert.deepEqual(original.active, ["claude"]);
  const legacy = JSON.stringify([original]);
  writeFixtureRoster(directory, legacy);
  const before = await capture(sources, join(root, "legacy"));
  const earlier = await restore(before, join(root, "earlier"));
  assert.equal(archived(earlier), legacy);
  assert.equal(restart(directory), legacy);
  const pending = stored().copies;
  assert.equal(pending.length, 1);

  change("apply", ["grok"]);
  const migrated = restart(directory);
  const [entry] = registrations(migrated);
  assert.equal(
    migrated,
    JSON.stringify({ version: 1, registrations: [entry] }),
  );
  assert.deepEqual(entry.active, ["claude", "grok"]);
  const grok = entry.writers.find((w) => w.route === "grok")!;
  assert.equal(grok.build, builds.grok);
  assert.deepEqual(
    entry.writers.find((w) => w.route === "claude"),
    original.writers[0],
  );
  await assert.rejects(restore(before, join(root, "stale")), /Stale originals/);

  builds.grok = "e".repeat(64);
  change("requalify", ["grok"]);
  const renewed = restart(directory);
  assert.deepEqual(JSON.parse(renewed), {
    version: 1,
    registrations: [
      {
        ...entry,
        writers: [original.writers[0], { ...grok, build: builds.grok }],
      },
    ],
  });
  const generation = await capture(sources, join(root, "pristine"));
  const working = await restore(generation, join(root, "working"));
  assert.equal(archived(working), renewed);
  const copy = dirname(working.find((f) => f.role === "roster")!.file);
  const home = dirname(working.find((f) => f.project === repo.project)!.file);
  const bytes = working.map((f) => readFileSync(f.file));
  for (const route of ["claude", "grok"]) {
    assert.throws(
      () => connectWriter(copy, repo.root, route, builds[route]),
      /Roster unavailable/,
    );
  }
  read(home, repo.project, ({ db }) => {
    assert.deepEqual(
      db
        .prepare("SELECT stamp FROM proposal_writers ORDER BY serial")
        .all()
        .map((w) => w.stamp),
      [original.writers[0].stamp, grok.stamp],
    );
    assert.deepEqual(
      db
        .prepare("SELECT writer_stamp,token,revision FROM lesson_pending")
        .all(),
      pending,
    );
  });
  assert.deepEqual(
    working.map((f) => readFileSync(f.file)),
    bytes,
  );

  change("revoke", ["grok"]);
  assert.deepEqual(JSON.parse(restart(directory)), {
    version: 1,
    registrations: [original],
  });
  assert.throws(() => inbox.connect("grok"), /Writer unavailable/);
  assert.deepEqual(stored().copies, pending);
  await assert.rejects(
    restore(generation, join(root, "revoked")),
    /Stale originals/,
  );
  assert.equal(archived(generation.files), renewed);
  assert.equal(archived(before.files), legacy);
});
