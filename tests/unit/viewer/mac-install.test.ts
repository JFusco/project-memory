import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { realpathSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

test(
  "Mac installation preserves existing apps on refusal and guarded rollback",
  { skip: process.platform !== "darwin" },
  (t) => {
    const root = realpathSync(
      mkdtempSync(join(tmpdir(), "dashboard-install-")),
    );
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const check = join(root, "probe");
    execFileSync(
      "xcrun",
      [
        "swiftc",
        "-parse-as-library",
        "scripts/mac/DashboardBundle.swift",
        "scripts/mac/DashboardExchange.swift",
        "tests/mac/InstallCheck.swift",
        "-o",
        check,
      ],
      { timeout: 90000 },
    );
    const output = execFileSync(check, [root], {
      encoding: "utf8",
      timeout: 15000,
    });
    assert.match(output, /passed substitute/);
    assert.match(output, /passed replace/);
    assert.match(output, /passed receipt/);
    assert.match(output, /passed create-race/);
  },
);
