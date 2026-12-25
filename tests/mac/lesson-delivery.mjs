import assert from "node:assert/strict";
import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { enrollment } from "../unit/projects/proposal-fixture.ts";
import { connectWriter } from "../../server/lessons/inbox/delivery.ts";
import { checkoutIdentity } from "../../server/projects/checkout.ts";
import { configure } from "../../server/projects/configure.ts";
import { connectionDiagnostics } from "../../server/projects/connection-diagnostics.ts";
import { manageWriters } from "../../server/projects/proposal-enrollment.ts";
import { hasInbox } from "../../server/store/inbox.ts";
import { read } from "../../server/store/read.ts";

const yes = () => true;

function approveNeighbor(f) {
  const repo = f.init("neighbor");
  configure(f.home, repo, false);
  const input = { home: f.home, checkout: repo.root, builds: f.builds };
  const manage = (action, agents = [], expected) =>
    manageWriters(f.directory, { ...input, action, agents, expected }, yes);
  const view = manage("enable", [], manage("status").token);
  manage("apply", ["claude"], view.token);
  return repo;
}

function inspect(f, repo, builds = f.builds) {
  const { checkoutId, revisionId } = checkoutIdentity(repo.root);
  return connectionDiagnostics(f.directory, {
    home: f.home,
    checkout: repo.root,
    checkoutId,
    revisionId,
    builds,
  }).find((row) => row.route === "claude");
}

// Inspect every pending row, including unexpected writers or an extra draft.
// A sender response or a pending indicator alone cannot prove delivery.
function drafts(home, repo) {
  return read(home, repo.project, ({ db }) =>
    hasInbox(db)
      ? db
          .prepare(
            `SELECT w.root,w.tree,w.agent,p.revision,p.version,
          p.operation,p.symptom,p.problem,p.fix,p."check"
          FROM lesson_pending p LEFT JOIN proposal_writers w ON w.stamp=p.writer_stamp`,
          )
          .all()
          .map((row) => ({ ...row }))
      : [],
  );
}

export function verifyRepair(home, selected, neighbor, repair) {
  assert.notEqual(selected.project, neighbor.project);
  assert.deepEqual(drafts(home, neighbor), [], "Neighbor received a draft");
  const { root, tree, revision } = selected;
  assert.deepEqual(
    drafts(home, selected),
    [{ root, tree, agent: "claude", revision, ...repair }],
    "Expected exactly the sample repair in the selected inbox",
  );
}

function run() {
  let step = "temporary setup";
  try {
    process.umask(0o077);
    const root = realpathSync(mkdtempSync(join(tmpdir(), "lesson-delivery-")));
    let cleanup;
    try {
      // This standalone process owns the entire temporary fixture, including
      // the default home checked by the enrollment policy and Git's settings.
      Object.assign(process.env, {
        HOME: root,
        TMPDIR: root,
        XDG_CONFIG_HOME: root,
        PROJECT_MEMORY_HOME: join(root, "unused"),
      });
      assert.equal(homedir(), root);
      assert.equal(tmpdir(), root);
      const f = enrollment({
        after(fn) {
          cleanup = fn;
        },
      });
      const neighbor = approveNeighbor(f);
      f.change("apply", ["claude"]);

      step = "sender build approval";
      const stale = { claude: "d".repeat(64) };
      assert.equal(inspect(f, f.repo, stale).authority, "renew");
      assert.throws(
        () => connectWriter(f.directory, f.repo.root, "claude", stale.claude),
        { message: "Writer unavailable" },
      );
      for (const repo of [f.repo, neighbor]) {
        assert.equal(inspect(f, repo).authority, "approved");
        assert.equal(f.stored(repo.project).installed, false);
      }

      step = "approved sender";
      const send = f.connect();
      step = "repair submission";
      send(f.raw, yes, yes);
      step = "inbox verification";
      verifyRepair(f.home, f.repo, neighbor, f.raw);
      step = "connection diagnostics";
      for (const [repo, expected] of [
        [f.repo, "present"],
        [neighbor, "none"],
      ]) {
        const row = inspect(f, repo);
        assert.equal(row.pending, expected);
        assert.equal(row.delivery, "unconfirmed");
      }
    } finally {
      try {
        cleanup?.();
        rmSync(root, { recursive: true });
      } catch {
        step = "fixture cleanup";
        throw Error();
      }
    }
    console.log(
      "Synthetic sender blocked at build approval. Both inboxes stayed empty.",
    );
    console.log(
      "Synthetic repair received once in the selected inbox and never in its neighbor.",
    );
    console.log("Live delivery remains unconfirmed.");
  } catch {
    console.error("Synthetic delivery check failed at " + step + ".");
    process.exitCode = 1;
  }
}

if (import.meta.main) {
  if (process.argv.length === 2) run();
  else {
    console.error("The delivery sample takes no arguments.");
    process.exitCode = 1;
  }
}
