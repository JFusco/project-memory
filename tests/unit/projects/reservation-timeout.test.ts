import assert from "node:assert/strict";
import child from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { join } from "node:path";
import test from "node:test";
import { identity } from "../../../server/projects/identity.ts";
import { enrollment } from "./proposal-fixture.ts";

test("batched Git reads share the deadline and ordinary identity keeps its default timeout", (t) => {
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
      if (args.includes("--show-toplevel") && args.includes("--verify")) {
        assert.ok(
          args.includes("--git-common-dir") &&
            args.includes("--absolute-git-dir"),
        );
        const dir = join(repo.root, ".git");
        return [repo.root, dir, dir, repo.revision].join("\n");
      }
      if (args.includes("--show-toplevel")) return repo.root;
      if (args.includes("--verify")) return repo.revision;
      return join(repo.root, ".git");
    },
  );
  syncBuiltinESMExports();
  try {
    assert.deepEqual(identity(repo.root), repo);
    assert.deepEqual(timeouts.splice(0), [3000, 3000, 3000, 3000]);
    const deadline = time + 450;
    for (let index = 0; index < 4; index++)
      assert.deepEqual(identity(repo.root, deadline), repo);
    assert.throws(() => identity(repo.root, deadline), /Reservation expired/);
    assert.deepEqual(timeouts.splice(0), [450, 350, 250, 150, 50]);
    assert.throws(() => identity(repo.root, time + 0.9), /Reservation expired/);
    assert.throws(() => identity(repo.root, NaN), /Reservation expired/);
    assert.equal(timeouts.length, 0);
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
});
