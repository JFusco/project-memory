import assert from "node:assert/strict";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { maintain } from "../../../../server/retention/desktop.ts";
import { access } from "../../../../server/store/access.ts";
import { checkDesktop } from "../../../../server/store/desktop-layout.ts";
import { withQueue } from "../../../../server/store/desktop-queue.ts";
import { hasDrafts } from "../../../../server/store/drafts.ts";
import { existingFile } from "../../../../server/store/file.ts";
import { read } from "../../../../server/store/read.ts";
import type { Source } from "./generation.ts";

const lifetime = 30 * 86400000;

function boundary(
  source: Source,
  table: string,
  check: (db: DatabaseSync, expired: boolean) => void,
) {
  const { project, file } = source;
  assert.ok(project);
  const home = dirname(file);
  const created = read(
    home,
    project,
    ({ db }) => db.prepare("SELECT created FROM " + table).get()?.created,
  );
  assert.equal(typeof created, "number");
  const end = Number(created) + lifetime;
  for (const now of [end - 1, end]) {
    access(home, project, ({ db }) => check(db, now === end), false, now);
  }
}

function handoffs({ file, project }: Source) {
  assert.ok(project);
  const home = dirname(file);
  const drafts = read(home, project, ({ db }) =>
    db
      .prepare("SELECT agent, created FROM handoff_drafts ORDER BY created")
      .all(),
  );
  assert.equal(drafts.length, 2);
  const ends = drafts.map((row) => Number(row.created) + lifetime);
  for (const now of new Set(ends.flatMap((end) => [end - 1, end]))) {
    const remaining = drafts
      .filter((_, i) => ends[i] > now)
      .map((row) => row.agent)
      .sort();
    access(
      home,
      project,
      ({ db }) => {
        const marker = db
          .prepare("SELECT 1 FROM sqlite_schema WHERE name='desktop_progress'")
          .get();
        assert.equal(!!marker, remaining.includes("desktop-progress"));
        assert.equal(hasDrafts(db), !!remaining.length);
        if (remaining.length)
          assert.deepEqual(
            db
              .prepare("SELECT agent FROM handoff_drafts ORDER BY agent")
              .all()
              .map((row) => row.agent),
            remaining,
          );
        assert.equal(
          db.prepare("SELECT version FROM handoff_selection").get()?.version,
          1,
        );
      },
      false,
      now,
    );
  }
}

// This copy cannot authorize an intake. Exercise only retention using the
// historical clock, without rewriting its location or grant seals.
function desktop({ file }: Source, location: string) {
  const directory = dirname(dirname(file));
  const open = () =>
    withQueue(directory, { readOnly: true }, () =>
      assert.fail("Copied queue accepted"),
    );
  assert.throws(open, /Invalid local clock/);
  const db = new DatabaseSync(existingFile(file));
  try {
    db.exec("BEGIN IMMEDIATE");
    const q = {
      ...checkDesktop(db, location),
      db,
      file,
      location,
      verify: () => assert.fail("No access to a copied queue"),
    };
    const rates = db.prepare("SELECT at FROM desktop_rate ORDER BY at");
    const drafts = db.prepare(
      "SELECT created, state FROM desktop_drafts ORDER BY created",
    );
    const originalRates = rates.all();
    const originalDrafts = drafts.all();
    assert.equal(originalRates.length, 2);
    assert.deepEqual(
      originalDrafts.map((row) => row.state),
      ["saved", "draft"],
    );
    assert.ok(Number(originalRates[0].at) < Number(originalRates[1].at));
    assert.ok(
      Number(originalDrafts[0].created) < Number(originalDrafts[1].created),
    );
    const deadlines = [
      ...originalRates.map((row) => Number(row.at) + 3600000),
      ...originalDrafts.map((row) => Number(row.created) + lifetime),
    ].sort((a, b) => a - b);
    for (const end of deadlines) {
      for (const now of [end - 1, end]) {
        maintain(q, now);
        assert.deepEqual(
          rates.all(),
          originalRates.filter((row) => Number(row.at) + 3600000 > now),
        );
        assert.deepEqual(
          drafts.all(),
          originalDrafts.filter((row) => Number(row.created) + lifetime > now),
        );
      }
    }
    assert.equal(
      db.prepare("SELECT count(*) AS n FROM desktop_sources").get()?.n,
      1,
    );
    db.exec("COMMIT");
  } finally {
    db.close();
  }
  assert.throws(open, /Invalid local clock/);
}

export function verifyExpiry(
  [inbox, proof, , tasks, , queue]: readonly Source[],
  location: string,
) {
  boundary(inbox, "lesson_pending", (db, expired) => {
    assert.equal(
      db.prepare("SELECT count(*) AS n FROM lesson_pending").get()?.n,
      expired ? 0 : 1,
    );
    assert.equal(
      db.prepare("SELECT count(*) AS n FROM lesson_saved").get()?.n,
      1,
    );
  });
  boundary(proof, "lesson_candidates", (db, expired) => {
    for (const table of [
      "lesson_candidates",
      "lesson_proofs",
      "lesson_shares",
    ]) {
      assert.equal(
        db.prepare("SELECT count(*) AS n FROM " + table).get()?.n,
        expired ? 0 : 1,
        table,
      );
    }
  });
  handoffs(tasks);
  desktop(queue, location);
}
