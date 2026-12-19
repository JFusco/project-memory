import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolve } from "node:path";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { operate } from "../../../server/sessions/operate.ts";
import { selection } from "../../../server/store/selection.ts";
import { save } from "../../../server/handoffs/save.ts";
import { resume } from "../../../server/handoffs/resume.ts";

test("failed commit restores checkpoint, selection and search for every mutation", (t) => {
  const { repo, key, home, run } = fixture(t, false);
  access(home, repo.project, (s) =>
    save(s, repo, key, 0, { next: "RetainedFixture" }),
  );
  const read = () => access(home, repo.project, (s) => resume(s, repo, key));
  const before = read();
  const [entry] = run("history") as { id: string }[];
  for (const action of ["correct", "claim", "forget"]) {
    assert.throws(
      () =>
        access(home, repo.project, (s) => {
          s.db.exec(
            "PRAGMA defer_foreign_keys=ON; INSERT INTO skip_counts VALUES('missing','temporary',1)",
          );
          operate(s, repo, key, action, {
            id: entry.id,
            details: { next: "RejectedFixture" },
          });
          assert.equal(
            selection(s.db, { tree: repo.tree, task: "mobile" }).version,
            2,
          );
        }),
      /FOREIGN KEY constraint failed/,
    );
    assert.deepEqual(read(), before);
    assert.deepEqual(run("history", { query: "RetainedFixture" }), [entry]);
    assert.deepEqual(run("history", { query: "RejectedFixture" }), []);
  }
});

test("a lost correction reply requires reading the newer version", (t) => {
  const { repo, key, home, run } = fixture(t, false);
  const write = (version: number) =>
    access(home, repo.project, (s) =>
      save(s, repo, key, version, { next: "New work." }),
    );
  write(0);
  const [entry] = run("history") as { id: string }[];
  run("correct", { id: entry.id, details: { next: "Revised." } }); // Discard the committed reply.
  assert.throws(() => write(1), /Handoff conflict/);
  const seen = access(home, repo.project, (s) => resume(s, repo, key));
  assert.equal(seen.handoff?.next, "Revised.");
  assert.deepEqual(write(seen.version), { version: 3, saved: true });
});

test("two claims produce one winner and one version advance", async (t) => {
  const { repo, key, home, start } = fixture(t, false);
  const rival = start("mobile", "codex", "rival");
  access(home, repo.project, (s) =>
    save(s, repo, key, 0, { next: "Claim once." }),
  );
  const id = access(home, repo.project, (s) =>
    selection(s.db, { tree: repo.tree, task: "mobile" }),
  ).checkpoint!;
  const results = await Promise.allSettled(
    [key, rival].map((actor) =>
      promisify(execFile)(
        process.execPath,
        [resolve("server/cli.ts"), "claim", actor, id],
        {
          cwd: repo.root,
          env: { PATH: process.env.PATH, PROJECT_MEMORY_HOME: home },
        },
      ),
    ),
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  const failed = results.find((r) => r.status === "rejected");
  assert.match(failed?.reason.stderr, /Project Memory unavailable/);
  assert.deepEqual(
    access(home, repo.project, (s) => resume(s, repo, key)),
    { version: 2, handoff: null },
  );
});
