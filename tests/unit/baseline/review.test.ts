import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { writeFileSync } from "node:fs";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { approve } from "../../../server/baseline/approve.ts";
import { identity } from "../../../server/projects/identity.ts";
import { request } from "../../../server/viewer/request.ts";
import type { review } from "../../../server/baseline/review.ts";

test("human review pins source, checkout and note without changing agent reads", (t) => {
  const { repo, git, home, run } = fixture(t);
  const commit = (path: string, value: string) => {
    writeFileSync(join(repo.root, path), value);
    git("-C", repo.root, "add", path);
    git("-C", repo.root, "commit", "-qm", "fixture");
    return identity(repo.root);
  };
  const source = "README.md";
  const first = commit(source, "Old guide");
  const saved = { section: "decisions", source, text: "Older note" };
  const state = { ...saved, section: "state", text: "Previously supported." };
  access(home, repo.project, (s) =>
    approve(s, first, first.revision, [saved, state]),
  );
  const read = (id = "decisions") =>
    request(home, {
      project: repo.project,
      action: "review",
      id,
    }) as ReturnType<typeof review>;
  const submit = (version: string, extra = {}) =>
    request(home, {
      action: "refresh",
      project: repo.project,
      id: "decisions",
      details: { version, text: "Revised note", confirmed: true, ...extra },
    });
  assert.throws(() => read());
  commit("feature.txt", "unrelated material");
  assert.equal(read("state").files, 1);
  assert.doesNotMatch(JSON.stringify(read("state")), /unrelated material/);
  commit(source, "New guide");
  writeFileSync(join(repo.root, source), "working copy");
  const before = read();
  assert.equal(before.excerpt, "New guide");
  assert.equal(before.text, saved.text);
  assert.equal(run("baseline", {}, undefined, identity(repo.root)), undefined);
  assert.throws(() => submit(before.version, { confirmed: false }));
  assert.throws(() => submit(before.version, { source: "AGENTS.md" }));
  assert.throws(() => submit(before.version, { text: "password: private" }));
  commit(source, "Password: do not display");
  assert.throws(() => submit(before.version));
  assert.equal(read().excerpt, undefined);
  const { version } = read();
  submit(version);
  assert.match(
    String(run("baseline", {}, undefined, identity(repo.root))),
    /Revised note/,
  );
  assert.doesNotMatch(
    String(run("baseline", {}, undefined, identity(repo.root))),
    /Older note|Previously supported|do not display/,
  );
  assert.throws(() => submit(version));
  git("-C", repo.root, "rm", source);
  git("-C", repo.root, "commit", "-qm", "delete");
  assert.equal(read().available, false);
  assert.throws(() => submit(read().version));
});
