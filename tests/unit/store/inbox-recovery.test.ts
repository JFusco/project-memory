import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";
import { submitProposal } from "../../../server/lessons/inbox/submit.ts";
import { access } from "../../../server/store/access.ts";
import { inboxFixture } from "../lessons/inbox/fixture.ts";

test("a killed save requires recovery and the next read leaves the rollback journal untouched", async (t) => {
  const { home, origin, host, raw } = inboxFixture(t);
  const { project, root } = origin;
  assert.equal(submitProposal(origin, raw, host), "accepted");
  access(home, project, ({ db }) => {
    // Enough existing pages to force dirty pages out of the tiny writer cache.
    const insert = db.prepare("INSERT INTO deliveries VALUES(?,4102444800000)");
    for (let i = 0; i < 256; i++) insert.run(i + "x".repeat(500));
  });
  const file = join(home, project + ".sqlite");
  const child = fork(
    new URL("./inbox-recovery-writer.ts", import.meta.url),
    [],
    {
      stdio: ["ignore", "pipe", "ignore", "ipc"],
      timeout: 20000,
    },
  );
  const exit = once(child, "exit");
  try {
    const ready = once(child.stdout!, "data");
    child.send(origin);
    const [signal] = await Promise.race([ready, exit]);
    assert.equal(String(signal), "ready");
    child.kill("SIGKILL");
    assert.equal((await exit)[1], "SIGKILL");
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill("SIGKILL");
      await exit;
    }
  }
  const snapshot = () =>
    [file, file + "-journal"].map((path) => readFileSync(path));
  const before = snapshot();
  assert.ok(before[1].length > 512);
  const reply = await reviewOnMac({
    action: "list",
    kind: "pending",
    page: 0,
    source: home,
    checkout: root,
  });
  assert.deepEqual(reply, { state: "needs-recovery" });
  assert.deepEqual(snapshot(), before);
  // Only this fixture performs explicit recovery, after verifying the reader.
  access(home, project, ({ db }) => {
    assert.equal(
      db.prepare("SELECT count(*) n FROM lesson_pending").get()?.n,
      1,
    );
    assert.equal(db.prepare("SELECT count(*) n FROM lesson_saved").get()?.n, 0);
    assert.equal(
      db
        .prepare(
          "SELECT count(*) n FROM deliveries WHERE received=4102444800000",
        )
        .get()?.n,
      256,
    );
  });
});
