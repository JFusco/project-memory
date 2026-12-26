import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, renameSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { recoverLessonPair } from "../../../server/store/lesson-transaction.ts";
import { pair } from "./lesson-pair.ts";
import { access } from "../../../server/store/access.ts";
import { withQueue } from "../../../server/store/desktop-queue.ts";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";
import { dashboard } from "../../../server/viewer/dashboard.ts";
import { projects } from "../../../server/viewer/projects.ts";
import { desktopReview } from "../../../server/agents/desktop-review.ts";
import { checkoutIdentity } from "../../../server/projects/checkout.ts";
import { configure } from "../../../server/projects/configure.ts";

// Simulate process death after dirty pages reach both files, or immediately
// after SQLite returns from COMMIT but before the caller receives the result.
const child = `
import { lessonTransaction } from "./server/store/lesson-transaction.ts";
import { withRoster } from "./server/store/proposal-roster.ts";
import { insert, retire } from "./tests/unit/store/lesson-pair.ts";
import { copyFileSync } from "node:fs";
const [,home,project,directory,phase] = process.argv;
withRoster(directory,false,lock=>{
  lessonTransaction(home,project,lock.verify,Date.now,({db})=>{
    insert(db);
    retire(db);
    if(phase!=="after"){
      for(const schema of ["main","queue"]){
        db.exec("PRAGMA "+schema+".cache_size=2; CREATE TABLE "+schema+
          ".scratch(v); INSERT INTO "+schema+".scratch VALUES(zeroblob(500000))");
        if(phase==="cleaning"){
          db.exec("DROP TABLE "+schema+".scratch");
          const file=db.location(schema);
          copyFileSync(file+"-journal",file+".retained");
        }
      }
      if(phase!=="cleaning") process.kill(process.pid,"SIGKILL");
    }
    const run=db.exec.bind(db);
    db.exec=sql=>{
      run(sql);
      if(sql==="COMMIT") process.kill(process.pid,"SIGKILL");
    };
  },()=>{},directory);
});
`;

// The spilled pages and rollback records are SQLite's. Add the master name
// at the commit boundary reached by one or both journals.
function addSuperJournal(
  main: string,
  queue: string,
  present: boolean,
  mainOnly = false,
) {
  const master = main + "-mjABCDEF900";
  const path = Buffer.from(master);
  const end = Buffer.alloc(16);
  end.writeUInt32BE(path.length);
  end.writeUInt32BE(
    path.reduce((n, b) => n + (b > 127 ? b - 256 : b), 0) >>> 0,
    4,
  );
  Buffer.from("d9d505f920a163d7", "hex").copy(end, 8);
  if (present)
    writeFileSync(master, main + "-journal\0" + queue + "-journal\0", {
      mode: 0o600,
    });
  for (const file of mainOnly ? [main] : [main, queue])
    appendFileSync(
      file + "-journal",
      Buffer.concat([Buffer.alloc(4), path, end]),
    );
}

for (const phase of ["before", "main-only", "during", "cleaning", "after"])
  test(`process death ${phase} commit leaves exactly one copy`, async (t) => {
    const {
      home,
      project,
      directory,
      queue,
      main,
      repo,
      clock,
      init,
      run,
      check,
    } = pair(t);
    const crash = spawnSync(
      process.execPath,
      [
        "--disable-warning=ExperimentalWarning",
        "--input-type=module",
        "-e",
        child,
        home,
        project,
        directory,
        phase,
      ],
      { timeout: 15000, encoding: "utf8" },
    );
    assert.equal(crash.signal, "SIGKILL", crash.stderr);
    if (phase === "cleaning") {
      // Commit finished. Model interrupted cleanup by restoring just the
      // individual journals and the pointer to an already absent master.
      for (const file of [main, queue])
        renameSync(file + ".retained", file + "-journal");
      addSuperJournal(main, queue, false);
      assert.throws(
        () => withQueue(directory, {}, () => assert.fail()),
        /Recovery needed/,
      );
      access(home, project, ({ db }) => {
        assert.equal(
          db.prepare("SELECT COUNT(*) n FROM lesson_saved").get()?.n,
          1,
        );
      });
      assert.equal(existsSync(main + "-journal"), false);
      recoverLessonPair(home, project, () => {}, directory);
    } else if (phase !== "after") {
      for (const path of [main, queue])
        assert.ok(existsSync(path + "-journal"));
      // Only SQLite can perform rollback, during a fresh writable admission.
      if (phase === "main-only") {
        addSuperJournal(main, queue, true, true);
        const selected = { checkout: repo.root, source: home };
        assert.equal(
          dashboard({ ...selected, action: "catalog" }).state,
          "needs-recovery",
        );
        const host = {
          installation: () => directory,
          present: () => assert.fail("unexpected editor"),
          live: () => true,
          accept: () => assert.fail("unexpected decision"),
        };
        const list = { action: "unassignedList", page: 0 };
        const { checkoutId } = checkoutIdentity(repo.root);
        const restored = await desktopReview(
          { ...list, ...selected, checkoutId },
          host,
          clock,
        );
        assert.equal(restored.state, "list");
        assert.ok("items" in restored && restored.items);
        assert.equal(restored.items.length, 1);
        const sibling = init("Sibling");
        configure(home, sibling);
        for (const selection of [
          {},
          { ...selected, source: home + "-missing" },
          { ...selected, checkout: sibling.root },
        ])
          assert.deepEqual(
            await desktopReview({ ...list, ...selection }, host, clock),
            restored,
          );
      } else if (phase === "during") {
        addSuperJournal(main, queue, true);
        assert.throws(() => check(false), /Recovery needed/);
        const selected = { checkout: repo.root, source: home };
        for (const kind of ["pending", "saved"])
          assert.equal(
            (
              await reviewOnMac({
                ...selected,
                action: "list",
                kind,
                page: 0,
              })
            ).state,
            "needs-recovery",
          );
        assert.equal(
          dashboard({ ...selected, action: "catalog" }).state,
          "needs-recovery",
        );
        const sibling = init("Sibling");
        configure(home, sibling);
        assert.deepEqual(
          projects(home).map(({ key }) => key),
          [sibling.project],
        );
        const other = pair(t);
        assert.throws(
          () =>
            recoverLessonPair(other.home, other.project, () => {}, directory),
          /Recovery needed/,
        );
        other.check(false);
        assert.throws(() => check(false), /Recovery needed/);
        recoverLessonPair(home, project, () => {}, directory);
      } else run(() => {});
    }
    for (const path of [main, queue]) {
      const db = new DatabaseSync(path, { readOnly: true });
      try {
        assert.equal(
          db.prepare("PRAGMA integrity_check").get()?.integrity_check,
          "ok",
        );
        assert.equal(
          db.prepare("SELECT 1 FROM sqlite_schema WHERE name='scratch'").get(),
          undefined,
        );
      } finally {
        db.close();
      }
    }
    check(phase === "after" || phase === "cleaning");
  });
