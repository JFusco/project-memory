import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { permission, setPermission } from "../../../server/projects/grants.ts";
import { configure, disable } from "../../../server/projects/configure.ts";
import { save } from "../../../server/handoffs/save.ts";
import { resume } from "../../../server/handoffs/resume.ts";

test("only explicit grants extend a store and disable clears grants without losing manual selections", (t) => {
  const { repo, home, key, start } = fixture(t, false);
  const r = { ...repo, agent: "claude", provider: "fixture" };
  access(home, repo.project, (s) => {
    setPermission(s, r, false);
    assert.equal(s.db.prepare("PRAGMA user_version").get()?.user_version, 1);
    setPermission(s, r, true);
    assert.equal(s.db.prepare("PRAGMA user_version").get()?.user_version, 4);
    assert.ok(permission(s, r));
    assert.equal(permission(s, { ...r, agent: "codex" }), undefined);
    assert.throws(() => setPermission(s, { ...r, project: "wrong" }, true));
    save(s, repo, key, 0, { next: "Manual note" });
  });
  access(home, repo.project, disable);
  configure(home, repo);
  const reader = start("mobile", "manual", "after");
  access(home, repo.project, (s) => {
    assert.equal(permission(s, r), undefined);
    assert.equal(resume(s, repo, reader).handoff?.next, "Manual note");
    s.db.exec("PRAGMA user_version=3");
  });
  assert.throws(() => configure(home, repo), /Incompatible/);
});
