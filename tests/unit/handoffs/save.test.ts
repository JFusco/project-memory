import assert from "node:assert/strict";
import { test } from "node:test";
import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { resume } from "../../../server/handoffs/resume.ts";
import { save } from "../../../server/handoffs/save.ts";
import { identity } from "../../../server/projects/identity.ts";

test("save filters content, suppresses identical revisions and rejects stale versions first", (t) => {
  const { home, repo, key, run, git } = fixture(t, false);
  const data = { next: "Review.", decision: "Chosen." };
  const write = (version: number, input: unknown, source = repo) =>
    access(home, repo.project, (s) => save(s, source, key, version, input));
  assert.throws(() => write(0, { next: "secret" }), /Rejected input/);
  assert.deepEqual(write(0, data), { version: 1, saved: true });
  assert.deepEqual(write(1, { decision: "Chosen.", next: " Review. " }), {
    version: 1,
    saved: false,
  });
  assert.throws(() => write(0, data), /Handoff conflict/);
  assert.equal(write(1, { ...data, interrupted: true }).version, 2);
  git("-C", repo.root, "commit", "--allow-empty", "-qm", "changed");
  assert.equal(
    write(2, { ...data, interrupted: true }, identity(repo.root)).version,
    3,
  );
  assert.equal((run("history") as unknown[]).length, 3);
});

test("two processes observing one version produce one winner and no losing checkpoint", async (t) => {
  const { home, repo, key, start, run } = fixture(t, false);
  const second = start("mobile", "codex", "second");
  access(home, repo.project, (s) =>
    save(s, repo, key, 0, { next: "Original." }),
  );
  const children = [key, second].map((id, index) => {
    const expected = access(home, repo.project, (s) =>
      resume(s, repo, id),
    ).version;
    return { id, index, expected };
  });
  const program = `
 import {access} from "./server/store/access.ts";
 import {save} from "./server/handoffs/save.ts";
 const {home,repo,id,index,expected}=JSON.parse(process.argv[1]);
 try{
  const result=access(home,repo.project,s=>save(s,repo,id,expected,{next:"Writer "+index}));
  console.log(result.version);
 }catch(error){if(error.message!=="Handoff conflict")throw error; console.log("conflict");}
 `;
  const results = await Promise.all(
    children.map((child) =>
      promisify(execFile)(
        process.execPath,
        [
          "--disable-warning=ExperimentalWarning",
          "--input-type=module",
          "-e",
          program,
          JSON.stringify({ ...child, home, repo }),
        ],
        { cwd: resolve("."), env: { PATH: process.env.PATH } },
      ),
    ),
  );
  const output = results.map((x) => x.stdout.trim());
  assert.deepEqual([...output].sort(), ["2", "conflict"]);
  assert.equal(
    access(home, repo.project, (s) => resume(s, repo, key)).handoff?.next,
    "Writer " + output.indexOf("2"),
  );
  assert.equal((run("history") as unknown[]).length, 2);
});

test("a failed selection update rolls back checkpoint and search index", (t) => {
  const { home, repo, key, run } = fixture(t, false);
  access(home, repo.project, (s) => save(s, repo, key, 0, { next: "Before." }));
  assert.throws(
    () =>
      access(home, repo.project, (s) => {
        s.db.exec(
          "CREATE TEMP TRIGGER refuse BEFORE UPDATE ON handoff_selection BEGIN SELECT RAISE(ABORT,'fixture failure'); END",
        );
        save(s, repo, key, 1, { next: "Afterfixture." });
      }),
    /fixture failure/,
  );
  const result = access(home, repo.project, (s) => resume(s, repo, key));
  assert.equal(result.version, 1);
  assert.equal(result.handoff?.next, "Before.");
  assert.deepEqual(run("history", { query: "Afterfixture" }), []);
  assert.equal((run("history") as unknown[]).length, 1);
});
