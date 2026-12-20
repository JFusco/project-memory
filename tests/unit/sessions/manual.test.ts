import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "../../fixture.ts";
import { manualSession } from "../../../server/sessions/manual.ts";
import { configure, disable } from "../../../server/projects/configure.ts";
import { access } from "../../../server/store/access.ts";

test("manual authorization is fresh, scoped and independent of tool text", (t) => {
  const { home, repo, start, key, run, init } = fixture(t, false);
  const own = start("mobile", "manual", "local");
  const ok = () => true;
  assert.throws(() => manualSession(home, repo.root, key, ok));
  assert.throws(() => manualSession(home, init("different").root, own, ok));
  const approvals: string[] = [];
  const call = manualSession(home, repo.root, own, (task, op, content) => {
    assert.equal(task, "mobile");
    approvals.push(op + content);
    return op === "resume";
  });
  assert.throws(() => call("save", { next: "First" }));
  assert.throws(() => call("resume", { task: "another" }));
  assert.deepEqual(approvals, []);
  assert.deepEqual(call("resume", {}), { version: 0, handoff: null });
  assert.throws(() => call("save", { next: "First", approved: "yes" }));
  call("resume", {});
  assert.throws(() => call("save", { next: "First" }));
  assert.deepEqual(approvals, ["resume", "resume", 'save{"next":"First"}']);
  assert.deepEqual(run("history"), []);
  run("close", {}, own);
  assert.throws(() => call("resume", {}));
});

test("a closed or revoked binding cannot save even if approval has started", (t) => {
  for (const revoke of [false, true]) {
    const { home, repo, start, run } = fixture(t, false);
    const key = start("mobile", "manual", "local");
    const call = manualSession(home, repo.root, key, (_, op) => {
      if (op === "save") {
        if (revoke) {
          access(home, repo.project, disable);
          configure(home, repo);
        } else run("close", {}, key);
      }
      return true;
    });
    call("resume", {});
    assert.throws(() => call("save", { next: "Should fail." }));
    assert.deepEqual(
      run("history", {}, start("mobile", "manual", "other")),
      [],
    );
  }
});
