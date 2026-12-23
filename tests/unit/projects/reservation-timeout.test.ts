import assert from "node:assert/strict";
import child from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { identity } from "../../../server/projects/identity.ts";
import { enrollment } from "./proposal-fixture.ts";

test("each Git command uses the remaining monotonic time and ordinary identity keeps its default", (t) => {
  const { repo } = enrollment(t);
  let time = 100;
  const timeouts: number[] = [];
  t.mock.method(performance, "now", () => time);
  t.mock.method(
    child,
    "execFileSync",
    (_command: string, args: string[], opts: { timeout: number }) => {
      timeouts.push(opts.timeout);
      time += 100;
      if (args.includes("--show-toplevel")) return repo.root;
      if (args.includes("--verify")) return repo.revision;
      return join(repo.root, ".git");
    },
  );
  syncBuiltinESMExports();
  try {
    assert.deepEqual(identity(repo.root), repo);
    assert.deepEqual(timeouts.splice(0), [3000, 3000, 3000, 3000]);
    assert.deepEqual(identity(repo.root, time + 450), repo);
    assert.deepEqual(timeouts.splice(0), [450, 350, 250, 150]);
    assert.throws(() => identity(repo.root, time + 250), /Reservation expired/);
    assert.deepEqual(timeouts.splice(0), [250, 150, 50]);
    assert.throws(() => identity(repo.root, time + 0.9), /Reservation expired/);
    assert.throws(() => identity(repo.root, NaN), /Reservation expired/);
    assert.equal(timeouts.length, 0);
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
});
