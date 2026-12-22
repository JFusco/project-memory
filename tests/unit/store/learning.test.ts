import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { read } from "../../../server/store/read.ts";
import { hasInbox, initializeInbox } from "../../../server/store/inbox.ts";
import {
  setLearning,
  learningEpoch,
} from "../../../server/projects/learning.ts";
import { setPermission, permission } from "../../../server/projects/grants.ts";
import { configure, disable } from "../../../server/projects/configure.ts";
import { save } from "../../../server/handoffs/save.ts";
import { resume } from "../../../server/handoffs/resume.ts";

test("only explicit learning opt-in extends supported layouts and preserves prior selections", (t) => {
  for (const layout of [1, 3, 4]) {
    const { repo, home, key, start } = fixture(t, false);
    const id = repo.project;
    const client = { ...repo, agent: "claude", provider: "fixture" };
    const stamp = access(home, id, (s) => {
      if (layout >= 3) save(s, repo, key, 0, { next: "Review totals" });
      if (layout === 4) setPermission(s, client, true);
      assert.equal(learningEpoch(s, id), undefined);
      assert.throws(() => initializeInbox(s.db), /Inbox unavailable/);
      setLearning(s, id, false);
      assert.throws(() => setLearning(s, "foreign", true));
      assert.equal(
        s.db.prepare("PRAGMA user_version").get()?.user_version,
        layout,
      );
      return permission(s, client);
    });
    read(home, id, ({ db }) => {
      assert.equal(
        db.prepare("PRAGMA user_version").get()?.user_version,
        layout,
      );
      assert.equal(hasInbox(db), false);
    });
    const first = access(home, id, (s) => {
      setLearning(s, id, true);
      const epoch = learningEpoch(s, id);
      assert.ok(epoch);
      assert.equal(learningEpoch(s, "foreign"), undefined);
      setLearning(s, id, true);
      assert.equal(learningEpoch(s, id), epoch);
      return epoch;
    });
    access(home, id, (s) => {
      assert.equal(s.db.prepare("PRAGMA user_version").get()?.user_version, 5);
      assert.equal(hasInbox(s.db), false);
      assert.equal(permission(s, client), stamp);
      assert.equal(learningEpoch(s, id), first);
      setLearning(s, id, false);
      assert.equal(learningEpoch(s, id), undefined);
      setLearning(s, id, true);
      assert.notEqual(learningEpoch(s, id), first);
      disable(s);
      assert.throws(() => setLearning(s, id, true));
    });
    configure(home, repo);
    const reader = start("mobile", "manual", "next");
    access(home, id, (s) => {
      assert.equal(learningEpoch(s, id), undefined);
      if (layout >= 3)
        assert.equal(resume(s, repo, reader).handoff?.next, "Review totals");
    });
  }
});

test("incomplete learning layouts cannot be reopened", (t) => {
  const { home, repo } = fixture(t, false);
  access(home, repo.project, (s) => {
    setLearning(s, repo.project, true);
    s.db.exec("DROP TRIGGER lesson_edited");
  });
  assert.throws(() => configure(home, repo), /Incompatible/);
});
