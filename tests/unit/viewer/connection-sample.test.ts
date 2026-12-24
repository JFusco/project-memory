import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const modulePath = resolve("scripts/mac/dashboard/connection-sample.mjs");
const { sample } = await import(modulePath);

test("the disposable commit starts no maintenance before cleanup checks the sample", async (t) => {
  const parent = realpathSync(mkdtempSync(join(tmpdir(), "sample-trace-")));
  t.after(() => rmSync(parent, { recursive: true, force: true }));
  const trace = join(parent, "git.trace");
  await sample(
    resolve("server/cli.ts"),
    parent,
    () => "checked",
    async () => true,
    { environment: () => ({ GIT_TRACE2_EVENT: trace }) },
  );
  assert.deepEqual(readdirSync(parent), ["git.trace"]);
  const events = readFileSync(trace, "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  const commit = events.find(
    (e) =>
      e.event === "start" &&
      e.argv.includes("commit") &&
      e.argv.includes("--allow-empty"),
  );
  assert.ok(commit, "expected the isolated setup commit in the trace");
  const children = events.filter(
    (e) => e.event === "child_start" && e.sid === commit.sid,
  );
  assert.equal(
    children.some(
      (e) => e.argv.includes("maintenance") || e.argv.includes("gc"),
    ),
    false,
  );
});
