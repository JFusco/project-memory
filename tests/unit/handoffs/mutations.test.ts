import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { fixture } from "../../fixture.ts";
import { request } from "../../../server/viewer/request.ts";
import { access } from "../../../server/store/access.ts";
import { selection } from "../../../server/store/selection.ts";
import { save } from "../../../server/handoffs/save.ts";
import { resume } from "../../../server/handoffs/resume.ts";

for (const channel of ["CLI", "viewer"]) {
  test(channel + " edits rotate or clear only the current selection", (t) => {
    const { home, repo, key, run, start } = fixture(t, false);
    const rival = start("mobile", "codex", "competing");
    const scope = { tree: repo.tree, task: "mobile" };
    const read = () =>
      access(home, repo.project, (s) => resume(s, repo, rival));
    const head = () =>
      access(home, repo.project, (s) => selection(s.db, scope));
    const write = (version: number, next: string) =>
      access(home, repo.project, (s) => save(s, repo, key, version, { next }));
    const change = (action: string, id: string, details?: { next: string }) => {
      if (channel === "viewer")
        return request(home, {
          action,
          id,
          project: repo.project,
          ...scope,
          ...(details ? { details } : {}),
        });
      const args = action === "correct" ? [action, key] : [action, key, id];
      return JSON.parse(
        execFileSync(
          process.execPath,
          [
            "--disable-warning=ExperimentalWarning",
            resolve("server/cli.ts"),
            ...args,
          ],
          {
            env: { PATH: process.env.PATH, PROJECT_MEMORY_HOME: home },
            cwd: repo.root,
            encoding: "utf8",
            input: details ? JSON.stringify({ id, details }) : "",
          },
        ),
      );
    };
    const stale = (version: number) =>
      assert.throws(
        () =>
          access(home, repo.project, (s) =>
            save(s, repo, rival, version, { next: "Outdated." }),
          ),
        /Handoff conflict/,
      );
    const ordinary = run("checkpoint", { next: "Unselected." }) as {
      id: string;
    };
    const old = change("correct", ordinary.id, { next: "Still manual." });
    assert.equal(
      access(
        home,
        repo.project,
        (s) => s.db.prepare("PRAGMA user_version").get()?.user_version,
      ),
      1,
    );
    write(0, "BeforeCorrection");
    const first = head();
    assert.equal(first.version, 1);
    const updated = change("correct", first.checkpoint!, {
      next: "AfterCorrection",
    });
    assert.notEqual(updated.id, first.checkpoint);
    assert.equal(head().checkpoint, updated.id);
    assert.equal(read().handoff?.correctedAt, updated.corrected);
    assert.equal(read().handoff?.next, "AfterCorrection");
    assert.deepEqual(run("history", { query: "BeforeCorrection" }), []);
    stale(1);
    const second = head();
    assert.equal(second.version, 2);
    const rotated = change("correct", old.id, { next: "Still separate." });
    change("claim", rotated.id);
    change("forget", rotated.id);
    assert.deepEqual(head(), second);
    const backup = run("checkpoint", { next: "Older alternative." }) as {
      id: string;
    };
    change("claim", updated.id);
    assert.deepEqual(read(), { version: 3, handoff: null });
    stale(2);
    write(3, "ForgetSelection");
    assert.equal(read().version, 4);
    assert.equal(
      (run("history", { query: "ForgetSelection" }) as unknown[]).length,
      1,
    );
    change("forget", head().checkpoint!);
    assert.deepEqual(read(), { version: 5, handoff: null });
    assert.deepEqual(run("history", { query: "ForgetSelection" }), []);
    assert.ok(run("preview", { id: backup.id }));
    stale(4);
    stale(0);
    assert.deepEqual(read(), { version: 5, handoff: null });
  });
}
