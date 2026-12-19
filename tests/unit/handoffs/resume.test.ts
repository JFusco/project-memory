import assert from "node:assert/strict";
import { test } from "node:test";
import { join } from "node:path";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { resume } from "../../../server/handoffs/resume.ts";
import { save } from "../../../server/handoffs/save.ts";
import { identity } from "../../../server/projects/identity.ts";

test("empty selection and repeated resume ignore ordinary history and never claim", (t) => {
  const { key, repo, home, run, git } = fixture(t, false);
  const read = () => access(home, repo.project, (s) => resume(s, repo, key));
  run("checkpoint", { next: "First manual note." });
  assert.deepEqual(read(), { version: 0, handoff: null });
  assert.equal(
    access(
      home,
      repo.project,
      (s) => s.db.prepare("PRAGMA user_version").get()?.user_version,
    ),
    1,
  );
  const data = {
    decision: "Used both batches.",
    evidence: "Sample report.",
    verification: "Reported count.",
    failed: "Retest failed.",
    question: "Which revision?",
    next: "Check both.",
    interrupted: true,
  };
  const at = Date.now();
  access(home, repo.project, (s) => save(s, repo, key, 0, data), false, at);
  run("checkpoint", { next: "Newer unrelated manual note." });
  const first = read();
  assert.deepEqual(first, {
    version: 1,
    handoff: {
      untrusted: true,
      done: { decision: data.decision, evidence: data.evidence },
      checked: { reported: data.verification },
      blocked: { failed: data.failed, question: data.question },
      next: data.next,
      savedAt: at,
      correctedAt: null,
      revision: repo.revision,
      worktree: "unknown",
      warnings: ["interrupted", "worktree unknown"],
    },
  });
  assert.deepEqual(read(), first);
  assert.deepEqual(
    (run("history") as { status: string }[]).map((x) => x.status),
    ["ready", "interrupted", "ready"],
  );
  git("-C", repo.root, "commit", "--allow-empty", "-qm", "advance");
  const next = identity(repo.root);
  assert.deepEqual(
    access(home, repo.project, (s) => resume(s, next, key, "dirty")).handoff
      ?.warnings,
    ["interrupted", "revision changed", "worktree dirty"],
  );
});

test("unavailable and cross-scope references never fall back to history", (t) => {
  const { home, repo, run, start, key, git, root } = fixture(t, false);
  const other = start("other", "codex", "second");
  const record = run("checkpoint", { next: "Other task." }, other) as {
    id: string;
  };
  run("checkpoint", { next: "Manual fallback." });
  access(home, repo.project, (s) =>
    save(s, repo, key, 0, { next: "Selected." }),
  );
  const directory = join(root, "additional");
  git("-C", repo.root, "worktree", "add", "--detach", directory);
  const tree = identity(directory);
  const linked = start("mobile", "codex", "third", tree);
  access(home, repo.project, (s) => {
    assert.equal(resume(s, repo, other).handoff, null);
    assert.equal(resume(s, tree, linked).handoff, null);
    assert.throws(() => resume(s, tree, key), /Session unavailable/);
    s.db.prepare("UPDATE handoff_selection SET checkpoint=?").run(record.id);
  });
  assert.throws(
    () => access(home, repo.project, (s) => resume(s, repo, key)),
    /Unavailable checkpoint/,
  );
  assert.throws(
    () =>
      access(home, repo.project, (s) =>
        save(s, repo, key, 1, { next: "Replacement." }),
      ),
    /Unavailable checkpoint/,
  );
  assert.equal((run("history") as unknown[]).length, 2);
});
