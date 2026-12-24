import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { storage } from "../privacy/storage.ts";
import { reservationTimeout } from "../projects/reservation-timeout.ts";
import { checkCompatibility } from "./compatibility.ts";
import { checkDesktop } from "./desktop-layout.ts";
import { checkDurability, queueDurability } from "./desktop-durability.ts";
import {
  localPair,
  queueName,
  queueFile,
  type Queue,
} from "./desktop-queue.ts";
import { existingFile, storeFile } from "./file.ts";
import { checkLessonJournals } from "./lesson-journals.ts";
import { withRoster } from "./proposal-roster.ts";
import { policy, type Store } from "./access.ts";

// A decision may return a final check to run under reservation before COMMIT.
type Decide = (s: Store, queue?: Queue) => void | (() => void);

// Unlike ordinary access, a failed decision may not commit maintenance.
// The installation reservation belongs to the caller and outlives this one.
export function lessonTransaction(
  home: string,
  project: string,
  expected: () => void,
  clock: () => number,
  decide: Decide,
  committing: () => void,
  directory?: string,
) {
  transact(home, project, expected, directory, { clock, decide, committing });
}

// Recovery has no decision callback. SQLite may restore a disabled project,
// but only an enabled, current selection can authorize a lesson write.
function transact(
  home: string,
  project: string,
  expected: () => void,
  directory: string | undefined,
  decision?: {
    clock: () => number;
    decide: Decide;
    committing: () => void;
  },
) {
  if (
    directory !== undefined &&
    (storage(home) !== home || storage(directory) !== directory)
  )
    throw Error("Unsafe selection");
  const files =
    directory === undefined
      ? undefined
      : {
          main: join(home, project + ".sqlite"),
          queue: join(directory, "Unassigned", queueName + ".sqlite"),
        };
  const target = storeFile(home, project, false, expected, files);
  const queue =
    directory === undefined ? undefined : queueFile(directory, false, files);
  function verify() {
    target.verify();
    if (!queue) return;
    queue.verify();
    localPair(queue.file, target.file);
    checkLessonJournals(target.file, queue.file);
  }
  // No implicit creation, even if either file disappears during admission.
  if (queue) verify();
  const deadline = performance.now() + 1500;
  const db = new DatabaseSync(existingFile(target.file), { timeout: 1500 });
  try {
    if (queue) {
      db.exec(
        "PRAGMA trusted_schema=OFF; PRAGMA temp_store=MEMORY; PRAGMA fullfsync=ON",
      );
      verify();
      db.prepare("ATTACH DATABASE ? AS queue").run(existingFile(queue.file));
      db.exec("PRAGMA busy_timeout=" + reservationTimeout(deadline));
      queueDurability(db, true);
      verify();
      db.exec("PRAGMA busy_timeout=" + reservationTimeout(deadline));
      db.exec("BEGIN IMMEDIATE; PRAGMA busy_timeout=0");
      reservationTimeout(deadline);
    } else {
      db.exec(
        "PRAGMA trusted_schema=OFF; PRAGMA temp_store=MEMORY; PRAGMA secure_delete=ON; PRAGMA synchronous=EXTRA; PRAGMA fullfsync=ON; BEGIN IMMEDIATE",
      );
    }
    function reserved() {
      verify();
      if (!db.isTransaction || db.location("main") !== target.file)
        throw Error("Store changed");
      checkCompatibility(db, project, false);
      if (!queue) return;
      if (db.location("queue") !== queue.file) throw Error("Queue changed");
      checkDurability(db, true);
      return { ...queue, ...checkDesktop(db, queue.location, "queue"), db };
    }
    const attached = reserved();
    let beforeCommit: ReturnType<Decide> = undefined;
    if (decision) {
      const s = { db, now: decision.clock() };
      if (!Number.isSafeInteger(s.now) || s.now < 0 || policy(s).enabled !== 1)
        throw Error("Unavailable selection");
      beforeCommit = decision.decide(s, attached);
      if (queue) reserved();
      else verify();
    }
    // A brief read can overlap COMMIT. Give the lock a bounded wait here
    // without replaying a decision or waiting again during individual writes.
    if (queue) db.exec("PRAGMA busy_timeout=500");
    beforeCommit?.();
    decision?.committing();
    try {
      db.exec("COMMIT");
    } catch (failure) {
      // A busy COMMIT can leave both databases in the active transaction.
      // Only acknowledge rollback if SQLite actually completed it.
      if (queue && db.isTransaction) {
        db.exec("ROLLBACK");
        throw Error("Commit rolled back");
      }
      throw failure;
    }
  } finally {
    db.close();
  }
}

// Reopen only a known pair under the ordinary reservation order. There is no
// replay of the interrupted decision. Its caller must reread both stores.
export function recoverLessonPair(
  home: string,
  project: string,
  expected: () => void,
  directory: string,
) {
  withRoster(directory, false, (lock) => {
    transact(
      home,
      project,
      () => {
        expected();
        lock.verify();
      },
      directory,
    );
  });
}
