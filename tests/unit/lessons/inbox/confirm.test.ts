import assert from "node:assert/strict";
import test from "node:test";
import { withRoster } from "../../../../server/store/proposal-roster.ts";
import { lessonTransaction } from "../../../../server/store/lesson-transaction.ts";
import { confirmedWriters } from "../../../../server/projects/confirmed-writers.ts";
import { confirmPrivateLesson } from "../../../../server/lessons/inbox/confirm.ts";
import { enrollment } from "../../projects/proposal-fixture.ts";

test("a final approval failure rolls back the exact insertion, writer stamps and layout together", (t) => {
  const { home, origin, directory, raw, stored, change, connect } =
    enrollment(t);
  change("apply", ["claude"]);
  const deliver = connect();
  let commitAttempts = 0,
    present = false;
  const transaction = (stop: boolean) => {
    withRoster(directory, false, (lock) => {
      lessonTransaction(
        home,
        origin.project,
        lock.verify,
        Date.now,
        (s) => {
          const approved = confirmedWriters(directory, lock, origin, s);
          confirmPrivateLesson(s, origin, origin.revision, raw, raw, () => {
            approved();
            if (stop && s.db.prepare("SELECT 1 FROM lesson_saved").get()) {
              present = true;
              throw Error("Approval withdrawn");
            }
          });
        },
        () => {
          commitAttempts++;
        },
      );
    });
  };
  assert.throws(() => transaction(true), /Approval withdrawn/);
  assert.equal(present, true);
  assert.equal(commitAttempts, 0);
  assert.equal(stored().installed, false);
  transaction(false);
  assert.equal(commitAttempts, 1);
  deliver(
    { ...raw, problem: "The final page was processed twice" },
    () => true,
    () => true,
  );
  assert.equal(stored().copies.length, 1);
});
