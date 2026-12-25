import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { inboxFixture } from "../lessons/inbox/fixture.ts";
import { configure } from "../../../server/projects/configure.ts";
import { submitProposal } from "../../../server/lessons/inbox/submit.ts";

const sample = resolve("tests/mac/lesson-delivery.mjs");

test("a blocked build and a single routed repair leave the caller's files untouched", (t) => {
  const root = mkdtempSync(join(tmpdir(), "delivery sample "));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const settings = join(root, ".gitconfig");
  writeFileSync(settings, "invalid caller settings\n");
  const run = (...args: string[]) =>
    spawnSync(
      process.execPath,
      ["--disable-warning=ExperimentalWarning", sample, ...args],
      {
        cwd: root,
        encoding: "utf8",
        env: {
          PATH: process.env.PATH,
          HOME: root,
          TMPDIR: root,
          PROJECT_MEMORY_HOME: root,
          GIT_DIR: root,
        },
      },
    );
  const refused = run(root);
  assert.equal(refused.status, 1);
  assert.equal(refused.stdout, "");
  assert.equal(refused.stderr, "The delivery sample takes no arguments.\n");
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  assert.equal(
    result.stdout,
    "Synthetic sender blocked at build approval. Both inboxes stayed empty.\n" +
      "Synthetic repair received once in the selected inbox and never in its neighbor.\n" +
      "Live delivery remains unconfirmed.\n",
  );
  assert.deepEqual(readdirSync(root), [".gitconfig"]);
  assert.equal(readFileSync(settings, "utf8"), "invalid caller settings\n");
});

test("a misplaced, changed or extra repair cannot pass the delivery check", async (t) => {
  const { verifyRepair } = await import(sample);
  const { home, init, repo, raw, origin, host } = inboxFixture(t);
  const neighbor = init("other");
  configure(home, neighbor);
  const check = () => verifyRepair(home, repo, neighbor, raw);
  assert.throws(check, /Expected exactly/);
  assert.equal(submitProposal(origin, raw, host), "accepted");
  check();
  assert.throws(
    () => verifyRepair(home, neighbor, repo, raw),
    /Neighbor received/,
  );
  const different = { ...raw, fix: "Read a different page" };
  assert.throws(
    () => verifyRepair(home, repo, neighbor, different),
    /Expected exactly/,
  );
  assert.equal(submitProposal(origin, different, host), "accepted");
  assert.throws(check, /Expected exactly/);
});
