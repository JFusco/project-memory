import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { configure } from "../../server/projects/configure.ts";
import { setLearning } from "../../server/projects/learning.ts";
import { manageDesktop } from "../../server/projects/desktop-enrollment.ts";
import { connectDesktop } from "../../server/lessons/desktop/admit.ts";
import { access } from "../../server/store/access.ts";
import { withQueue } from "../../server/store/desktop-queue.ts";
import { hasInbox } from "../../server/store/inbox.ts";
import { read } from "../../server/store/read.ts";

// Only synthetic siblings under the signed driver's disposable root.
// Simulate two admitted drafts, then use the signed app for every decision.
export function unassignedDriver(f, probe, args) {
  const directory = join(f.root, "Approvals");
  const home = join(f.root, "Saved");
  const imports = f.init("Imports");
  const reports = f.init("Reports");
  const linked = join(f.root, "Linked");
  f.git("-C", imports.root, "worktree", "add", "--detach", linked);
  const build = "f".repeat(64);
  const live = () => true;
  for (const repo of [imports, reports]) {
    configure(home, repo);
    access(home, repo.project, (s) => setLearning(s, repo.project, true));
  }
  // All three are eligible destinations in their own right. The selected
  // project and even a shared project ID are insufficient for a match.
  for (const checkout of [imports.root, reports.root, linked]) {
    const target = { home, checkout, build };
    const act = (action, expected) =>
      manageDesktop(directory, { ...target, action, expected }, live);
    assert.equal(act("enable", act("status").token).state, "enabled");
  }
  const submit = connectDesktop(directory, build);
  const missing = {
    operation: "import",
    symptom: "incomplete-result",
    problem: "The last appointment was missing after import.",
    fix: "Flush the final appointment at the end of the file.",
    check: "Compared the calendars with and without a final line break.",
  };
  const duplicate = {
    operation: "import",
    symptom: "duplicate-result",
    problem: "All-day appointments appeared twice.",
    fix: "Keep a single entry for each calendar identifier.",
    check: "Imported the same calendar twice and compared event counts.",
  };
  for (const card of [missing, duplicate])
    submit(imports.root, card, live, live, performance.now() + 2500);

  const rows = () =>
    withQueue(directory, { readOnly: true }, ({ db }) =>
      db
        .prepare(
          'SELECT ref, created, state, problem, fix, "check" FROM desktop_drafts ORDER BY rowid',
        )
        .all()
        .map((row) => ({ ...row })),
    );
  const run = (mode) =>
    execFileSync(probe, [...args.slice(0, -1), mode], {
      stdio: "inherit",
      timeout: 180000,
    });
  const installed = (repo) =>
    read(home, repo.project, ({ db }) => hasInbox(db));
  const before = rows();
  assert.deepEqual(
    before.map((r) => r.problem),
    [missing.problem, duplicate.problem],
  );
  run("unassigned");
  assert.deepEqual(rows(), before);
  assert.equal(installed(imports), false);
  assert.equal(installed(reports), false);

  // Revoke this disposable approval in the actual menu while all three
  // rows are visible. The earlier Imports rows must survive unchanged.
  const retired = {
    ...missing,
    problem: "The last report was missing after import.",
    fix: "Read the final report before closing the file.",
    check: "Compared the report count with the original list.",
  };
  submit(reports.root, retired, live, live, performance.now() + 2500);
  assert.deepEqual(
    rows().map((row) => row.problem),
    [missing.problem, duplicate.problem, retired.problem],
  );
  const entries = () =>
    manageDesktop(directory, { action: "status" }, live).entries;
  const remaining = entries().filter(
    (entry) => entry.checkout !== reports.root,
  );
  assert.equal(remaining.length, 2);
  f.git("-C", imports.root, "commit", "--allow-empty", "-qm", "new revision");
  run("unassigned-save");
  assert.deepEqual(entries(), remaining);
  assert.equal(installed(reports), false);
  const saved = read(home, imports.project, ({ db }) =>
    db
      .prepare('SELECT tree, root, problem, fix, "check" FROM lesson_saved')
      .all(),
  );
  assert.equal(saved.length, 1);
  assert.deepEqual(
    { ...saved[0] },
    {
      tree: imports.tree,
      root: imports.root,
      problem: missing.problem,
      fix: "Read the final appointment even without a trailing line break.",
      check: missing.check,
    },
  );
  assert.deepEqual(
    rows(),
    before.map(({ ref, created }, i) => ({
      ref,
      created,
      state: i === 0 ? "saved" : "dismissed",
      problem: null,
      fix: null,
      check: null,
    })),
  );
  console.log(
    "Signed Desktop decisions left one edited private save and two text-free markers",
  );

  const extra = {
    ...missing,
    problem: "The last appointment lost its summary.",
    fix: "Read the summary before ending the appointment.",
  };
  submit(imports.root, extra, live, live, performance.now() + 2500);
  assert.equal(rows().filter((r) => r.state === "draft").length, 1);
  run("unassigned-confirm");
  assert.deepEqual(entries(), remaining);
  assert.equal(installed(reports), false);
  const confirmed = read(home, imports.project, ({ db }) =>
    db
      .prepare(
        'SELECT tree, root, problem, fix, "check" FROM lesson_saved WHERE problem = ?',
      )
      .all(extra.problem),
  );
  assert.deepEqual(
    confirmed.map((r) => ({ ...r })),
    [
      {
        tree: imports.tree,
        root: imports.root,
        problem: extra.problem,
        fix: "Check the final appointment before closing the calendar.",
        check: extra.check,
      },
    ],
  );
  assert.equal(rows().filter((r) => r.state === "saved").length, 2);
}
