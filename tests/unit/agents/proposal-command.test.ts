import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { isProposal } from "../../../server/agents/proposal-command.ts";

const directory = "/disposable";
test("only the exact private commands are recognized and none run from a checkout", () => {
  const cli = fileURLToPath(new URL("../../../server/cli.ts", import.meta.url));
  for (const action of [
    "desktop-enrollment",
    "desktop-drafts",
    "connection-diagnostics",
  ]) {
    assert.equal(isProposal(action), true);
    assert.equal(isProposal("--" + action), false);
    assert.equal(isProposal(action + " "), false);
    const result = spawnSync(process.execPath, [cli, action], {
      encoding: "utf8",
      env: {
        HOME: directory,
        PROJECT_MEMORY_HOME: directory,
        NODE_NO_WARNINGS: "1",
      },
      input: JSON.stringify({ action: "enable", checkout: directory }),
      timeout: 10000,
    });
    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.equal(
      result.stderr.trim(),
      "Project Memory unavailable. Check project, policy, session and input.",
    );
  }
});
