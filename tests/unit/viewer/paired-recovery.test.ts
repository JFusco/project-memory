import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import {
  readFileSync,
  writeFileSync,
  realpathSync,
  mkdtempSync,
  rmSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { request } from "node:http";
import { serveViewer } from "../../../server/viewer/serve.ts";
import { configure } from "../../../server/projects/configure.ts";
import { access } from "../../../server/store/access.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { fixture } from "../../fixture.ts";

test("paired reads isolate hot journals and refuse unauthenticated and unavailable requests", async (t) => {
  const p = fixture(t);
  const home = realpathSync(mkdtempSync("/tmp/pm-recovery-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const { project, tree } = p.repo;
  configure(home, p.repo, false);
  const other = p.init("healthy");
  configure(home, other, false);
  access(home, project, (s) => {
    setLearning(s, project, true);
    const insert = s.db.prepare(
      "INSERT INTO deliveries VALUES (?,4102444800000)",
    );
    for (let i = 0; i < 256; i++) insert.run(i + "x".repeat(500));
  });
  const file = join(home, project + ".sqlite");
  const crash = spawnSync(
    process.execPath,
    [
      "-e",
      `
 const db=new (require("node:sqlite").DatabaseSync)(process.argv[1]);
 db.exec("PRAGMA synchronous=FULL; PRAGMA cache_size=4; BEGIN IMMEDIATE; UPDATE project SET enabled=0; UPDATE deliveries SET received=2");
 process.kill(process.pid,"SIGKILL");`,
      file,
    ],
    { timeout: 15000 },
  );
  assert.equal(crash.signal, "SIGKILL");
  let key = "";
  const server = await serveViewer(home, (k) => {
    key = k;
  });
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });
  function post(data: object, token = key) {
    return new Promise<[number | undefined, unknown]>((resolve, reject) => {
      const req = request(
        {
          method: "POST",
          agent: false,
          socketPath: join(home, "viewer.sock"),
          headers: { "x-memory-key": token },
        },
        (res) => {
          let text = "";
          res
            .setEncoding("utf8")
            .on("data", (chunk) => (text += chunk))
            .on("end", () => resolve([res.statusCode, JSON.parse(text)]));
        },
      );
      req.on("error", reject);
      req.end(JSON.stringify(data));
    });
  }
  const snapshot = () => [file, file + "-journal"].map((f) => readFileSync(f));
  const before = snapshot();
  assert(before[1].length > 512);
  const projects = { action: "projects" };
  const list = { action: "lessonCheckouts", version: 1, project };
  assert.deepEqual(await post(projects), [
    200,
    [
      {
        key: other.project,
        name: "healthy",
        baselineAvailable: true,
        explorerAvailable: true,
        events: false,
      },
    ],
  ]);
  for (const body of [list, { ...list, action: "lessons", tree }]) {
    assert.deepEqual(await post(body, "bad"), [403, {}]);
    assert.deepEqual(await post(body), [409, {}]);
  }
  assert.deepEqual(snapshot(), before);
  access(home, project, () => {});
  assert.deepEqual(await post(list), [200, { version: 1, checkouts: [] }]);
  const [status, rows] = await post(projects);
  assert.equal(status, 200);
  assert(
    Array.isArray(rows) &&
      rows.length === 2 &&
      rows.some((row) => row.key === project && row.lessonsVersion === 1),
  );
  writeFileSync(join(home, other.project + ".sqlite-wal"), "unexpected", {
    mode: 0o600,
  });
  assert.deepEqual(await post(projects), [409, {}]);
});
