import assert from "node:assert/strict";
import {
  copyFileSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  renameSync,
} from "node:fs";
import { join } from "node:path";
import { DatabaseSync, StatementSync } from "node:sqlite";
import { test, type TestContext } from "node:test";
import { decideLesson } from "../../../server/lessons/inbox/decide.ts";
import { reviewPage } from "../../../server/lessons/inbox/review.ts";
import { submitProposal } from "../../../server/lessons/inbox/submit.ts";
import { access } from "../../../server/store/access.ts";
import { storeFile } from "../../../server/store/file.ts";
import { read } from "../../../server/store/read.ts";
import { inboxFixture } from "../lessons/inbox/fixture.ts";

function pendingReview(t: TestContext) {
  const { origin, home, raw, host } = inboxFixture(t);
  const { project, revision } = origin;
  assert.equal(submitProposal(origin, raw, host), "accepted");
  access(home, project, ({ db }) =>
    db.exec("INSERT INTO deliveries VALUES('sentinel',1)"),
  );
  const { file, verify } = storeFile(home, project, false);
  const directory = lstatSync(home, { bigint: true });
  const expected = () => {
    verify();
    const current = lstatSync(home, { bigint: true });
    if (directory.ino !== current.ino || directory.dev !== current.dev)
      throw Error("Folder changed");
  };
  const view = () =>
    read(home, project, (s) => ({
      pending: reviewPage(s, origin, revision, "pending", 0).items,
      saved: reviewPage(s, origin, revision, "saved", 0).items,
      sentinel: !!s.db
        .prepare("SELECT 1 FROM deliveries WHERE key='sentinel'")
        .get(),
    }));
  const before = view();
  assert.ok(before.sentinel);
  const { ref, problem, fix, check } = before.pending[0];
  const save = (guard: () => void, interrupt = false) =>
    access(
      home,
      project,
      (s) => {
        const status = decideLesson(s, origin, revision, "pending", 0, ref, {
          action: "save",
          problem,
          fix,
          check,
        });
        assert.equal(status, "done");
        if (interrupt) throw Error("Interrupted after saving");
        return status;
      },
      false,
      Date.now(),
      guard,
    );
  return { home, project, file, expected, view, before, save };
}

for (const replacement of ["file", "folder"]) {
  test(
    "a replacement " +
      replacement +
      " cannot receive a stale save or even expiry maintenance",
    (t) => {
      const { home, project, file, expected, view, before, save } =
        pendingReview(t);
      if (replacement === "file") {
        renameSync(file, file + ".previous");
        copyFileSync(file + ".previous", file);
      } else {
        // Keep the file identity unchanged. Only the selected directory differs.
        renameSync(home, home + "-previous");
        mkdirSync(home, { mode: 0o700 });
        renameSync(join(home + "-previous", project + ".sqlite"), file);
      }
      const bytes = readFileSync(file);
      const exec = t.mock.method(DatabaseSync.prototype, "exec");
      assert.throws(
        () => save(expected),
        replacement === "file" ? /Store changed/ : /Folder changed/,
      );
      assert.equal(exec.mock.calls.length, 0);
      exec.mock.restore();
      assert.deepEqual(readFileSync(file), bytes);
      assert.deepEqual(view(), before);
    },
  );
}

test("after waiting for BEGIN, recheck selection before running maintenance", (t) => {
  const { save, view, before } = pendingReview(t);
  const exec = t.mock.method(DatabaseSync.prototype, "exec");
  const writes = t.mock.method(StatementSync.prototype, "run");
  let checks = 0;
  assert.throws(
    () =>
      save(() => {
        if (++checks === 2) throw Error("Changed while waiting");
      }),
    /Changed while waiting/,
  );
  assert.ok(
    exec.mock.calls.some((call) =>
      call.arguments[0].includes("BEGIN IMMEDIATE"),
    ),
  );
  assert.equal(writes.mock.calls.length, 0);
  assert.deepEqual(view(), before);
});

for (const interrupt of [false, true]) {
  test(
    "selection changed before " +
      (interrupt ? "maintenance" : "decision") +
      " commit rolls back the whole reservation",
    (t) => {
      const { save, expected, view, before } = pendingReview(t);
      let checks = 0;
      assert.throws(
        () =>
          save(() => {
            expected();
            if (++checks === 3) throw Error("Changed before commit");
          }, interrupt),
        /Changed before commit/,
      );
      assert.equal(checks, 3);
      assert.deepEqual(view(), before);
      assert.equal(save(expected), "done");
      const after = view();
      assert.equal(after.sentinel, false);
      assert.equal(after.saved.length, 1);
      assert.deepEqual(after.pending, []);
    },
  );
}
