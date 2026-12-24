import assert from "node:assert/strict";
import { join } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import type { TestContext } from "node:test";
import { withRoster } from "../../../server/store/proposal-roster.ts";
import { initializeInbox } from "../../../server/store/inbox.ts";
import { lessonTransaction } from "../../../server/store/lesson-transaction.ts";
import { queueFile } from "../../../server/store/desktop-queue.ts";
import { read } from "../../../server/store/read.ts";
import { staging } from "../lessons/desktop/fixture.ts";

export function pair(t: TestContext) {
  const { home, repo, directory, decide, sender, inspect, clock, card, init } =
    staging(t);
  decide("enable");
  sender()();
  const [draft] = inspect().rows;
  assert.equal(draft.problem, card.problem);
  const project = repo.project;
  const main = join(home, project + ".sqlite");
  const queue = queueFile(directory).file;
  function run(body: (db: DatabaseSync) => void, committing = () => {}) {
    withRoster(directory, false, (lock) =>
      lessonTransaction(
        home,
        project,
        lock.verify,
        clock,
        ({ db }, q) => {
          assert.equal(q?.schema, "queue");
          assert.equal(q?.db, db);
          assert.equal(db.location("main"), main);
          assert.equal(db.location("queue"), queue);
          body(db);
        },
        committing,
        directory,
      ),
    );
  }
  function check(saved: boolean) {
    const rows = inspect().rows;
    assert.equal(rows.length, 1);
    assert.equal(rows[0].state, saved ? "saved" : "draft");
    assert.equal(rows[0].fingerprint, draft.fingerprint);
    assert.equal(rows[0].created, draft.created);
    assert.equal(rows[0].problem, saved ? null : draft.problem);
    read(home, project, ({ db }) => {
      assert.equal(
        db.prepare("PRAGMA user_version").get()?.user_version,
        saved ? 8 : 5,
      );
      if (saved)
        assert.deepEqual(
          db
            .prepare("SELECT problem FROM lesson_saved")
            .all()
            .map((r) => r.problem),
          [card.problem],
        );
    });
  }
  return {
    main,
    queue,
    home,
    directory,
    project,
    repo,
    clock,
    init,
    run,
    check,
  };
}

// Exercise SQLite cross-file commit with the actual migration and row shapes.
// Human review and source policy are checked separately by the agent tests.
export function insert(db: DatabaseSync) {
  initializeInbox(db);
  assert.equal(
    db
      .prepare(
        `INSERT INTO main.lesson_saved
    SELECT fingerprint,epoch,tree,root,created,ref,version,operation,symptom,problem,fix,"check"
    FROM queue.desktop_drafts JOIN queue.desktop_sources USING(stamp)
    WHERE state='draft'`,
      )
      .run().changes,
    1,
  );
}

export function retire(db: DatabaseSync) {
  assert.equal(
    db
      .prepare(
        `UPDATE queue.desktop_drafts SET state='saved', revision=NULL,
    version=NULL, operation=NULL, symptom=NULL, problem=NULL, fix=NULL, "check"=NULL
    WHERE state='draft'`,
      )
      .run().changes,
    1,
  );
}
