import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { foregroundMode } from "../../../server/agents/foreground.ts";
import { excludedModes } from "../../../server/agents/interactive.ts";

test("foreground mode includes Darwin ancestors and matches the terminal PID exactly", () => {
  for (const [platform, flags] of [
    ["darwin", ["-a"]],
    ["linux", []],
  ] as const) {
    for (const [status, stdout, expected] of [
      [0, "20\n2\n", false],
      [0, "20\n", true],
      [1, "", true],
      [2, "", false],
      [null, "", false],
      [0, "", false],
    ] as const) {
      const eligible = foregroundMode(
        "2",
        "1",
        excludedModes(true),
        platform,
        (command, args, options) => {
          assert.equal(command, "/usr/bin/pgrep");
          assert.deepEqual(args.slice(0, -1), [...flags, "-P", "1", "-f"]);
          assert.match(args.at(-1)!, /exec-review/);
          assert.deepEqual(options, { encoding: "utf8", timeout: 500 });
          return { status, stdout };
        },
      );
      assert.equal(eligible, expected);
    }
  }
});

test(
  "the nearest terminal process is checked even though it is an ancestor of pgrep",
  { skip: process.platform !== "darwin" },
  () => {
    const program = [
      "import {foregroundMode} from './server/agents/foreground.ts'",
      "import {excludedModes} from './server/agents/interactive.ts'",
      "console.log(foregroundMode(String(process.pid),String(process.ppid),excludedModes(true)))",
    ].join("\n");
    const probe = (mode: string) =>
      execFileSync(
        process.execPath,
        ["--input-type=module", "-e", program, mode],
        { encoding: "utf8" },
      ).trim();
    assert.equal(probe("exec"), "false");
    assert.equal(probe("interactive"), "true");
  },
);
