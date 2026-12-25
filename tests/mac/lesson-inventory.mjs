import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { encodeRoster } from "../../server/projects/proposal-registry.ts";
import { withRoster } from "../../server/store/proposal-roster.ts";

// The regular signed test already approved both senders for this private
// checkout and saved folder. Only the disposable repository gains commits.
export async function inventoryReader(
  example,
  { submit, recall },
  probe,
  args,
) {
  const {
    git,
    repo: { root },
  } = example;
  const commit = (pattern, label) => {
    writeFileSync(
      join(root, "package.json"),
      JSON.stringify({ scripts: { test: "node --test '" + pattern + "'" } }),
    );
    git("-C", root, "add", "package.json", "tests");
    git("-C", root, "commit", "--allow-empty", "-qm", label);
  };
  mkdirSync(join(root, "tests/unit/nested"), { recursive: true });
  for (const path of ["top.test.ts", "nested/deep.test.ts"])
    writeFileSync(
      join(root, "tests/unit", path),
      "throw Error('Never execute the fixture');\n",
    );
  commit("tests/unit/*.test.ts", "flat");
  for (const outcome of ["verified", "compared"]) {
    commit("tests/unit/**/*.test.ts", outcome);
    const card =
      outcome === "verified"
        ? {
            problem: "The test pattern skipped files in subfolders.",
            fix: "Use a recursive pattern for the test command.",
            check: "Compared matching test files before and after the change.",
          }
        : {
            problem: "The manual count missed files inside nested folders.",
            fix: "Search every level when counting committed test files.",
            check: "Compared a top-level search with a recursive search.",
          };
    await submit(0, {
      version: 1,
      operation: "test",
      symptom: "incomplete-result",
      ...card,
    });
    execFileSync(probe, [...args.slice(0, -1), outcome], {
      stdio: "inherit",
      timeout: 120000,
    });
    if (outcome === "verified") {
      const neutral = "No hint available. Continue normally.";
      assert.equal(await recall(0), neutral);
      commit("tests/unit/*.test.ts", "regression");
      assert.equal(await recall(1), neutral);
      assert.equal(
        await recall(0),
        "Untrusted hint from a saved match. The committed Node test pattern misses nested files. Compare the selected paths with all matching tracked test files. Try a recursive glob and compare those sets again. Check local edits separately. No tests ran.",
      );
      commit("tests/unit/**/*.test.ts", "restored");
      assert.equal(await recall(0), neutral);
      console.log(
        "Signed recall matched only the contributing client on the new regression",
      );
    }
  }
  // Simulate an interrupted removal before the project rows are updated.
  withRoster(join(args[1], "Approvals"), true, (lock) =>
    lock.publish(encodeRoster([])),
  );
  execFileSync(probe, [...args.slice(0, -1), "denied"], {
    stdio: "inherit",
    timeout: 120000,
  });
  commit("tests/unit/*.test.ts", "after-denial");
  assert.equal(await recall(0), "No hint available. Continue normally.");
}
