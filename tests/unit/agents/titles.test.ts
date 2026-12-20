import { identity } from "../../../server/projects/identity.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { fixture } from "../../fixture.ts";
import { connect } from "../../../server/agents/connection.ts";
import { access } from "../../../server/store/access.ts";
import { setPermission } from "../../../server/projects/grants.ts";
import { save } from "../../../server/handoffs/save.ts";

test("the private transport requires a live primary and the same opt-in throughout", (t) => {
  const { home, repo, root, git, key } = fixture(t, false);
  const recipient = { ...repo, agent: "codex", provider: "local" };
  const allow = (enabled: boolean) =>
    access(home, repo.project, (s) => setPermission(s, recipient, enabled));
  access(home, repo.project, (s) =>
    save(s, repo, key, 0, { next: "Private manual note" }),
  );
  const open = (native: string, source = repo, provider = "local") => {
    const child = spawn(process.execPath, ["-e", "process.stdin.resume()"], {
      env: {},
      cwd: source.root,
    });
    t.after(async () => {
      if (child.exitCode === null && child.signalCode === null) {
        const done = once(child, "exit");
        child.kill();
        await done;
      }
    });
    const proof = {
      native,
      provider,
      cwd: source.root,
      agent: "codex",
      mode: "interactive",
      role: "primary",
    };
    const live = connect(home, source, child, () => proof);
    const request = (name = "list_tasks") =>
      live.request(child, { id: 1, method: "tools/call", params: { name } });
    const initialize = () =>
      live.request(child, {
        id: 2,
        method: "initialize",
        params: {},
      });
    return { live, child, proof, request, initialize };
  };
  const before = open("before");
  assert.throws(before.initialize);
  assert.throws(() => before.request());
  allow(true);
  assert.throws(() => before.request());
  const active = open("active"),
    other = open("other", repo, "unapproved");
  assert.throws(other.initialize);
  assert.throws(() => other.request());
  assert.throws(() => active.live.request(other.child, {}));
  const init = active.initialize();
  assert.ok(init && "result" in init && "instructions" in init.result);
  assert.match(
    String(init.result.instructions),
    /^Project Memory is enabled for this chat\./,
  );
  assert.doesNotMatch(JSON.stringify(init), /manual|choices|active|local/);
  const listed = active.request();
  assert.ok(
    listed &&
      "result" in listed &&
      "content" in listed.result &&
      listed.result.content,
  );
  const data = JSON.parse(listed.result.content[0].text);
  assert.deepEqual(data, {
    complete: true,
    untrusted: true,
    choices: [],
    start: data.start,
  });
  assert.equal(typeof data.start, "string");
  for (const name of [
    "list_tasks",
    "history",
    "preview",
    "checkpoint",
    "resume",
    "save",
    "enable",
  ]) {
    const response = active.request(name);
    assert.ok(response && "error" in response);
  }
  const linked = join(root, "linked");
  git("-C", repo.root, "worktree", "add", "--detach", linked);
  const alt = open("linked", identity(linked));
  assert.throws(alt.initialize);
  assert.throws(() => alt.request());
  const changed = open("worker");
  changed.proof.role = "worker";
  assert.throws(changed.initialize);
  assert.throws(() => changed.request());
  changed.proof.role = "primary";
  assert.throws(() => changed.request());
  allow(false);
  assert.throws(active.initialize);
  allow(true);
  assert.throws(active.initialize);
  assert.throws(() => active.request());
  access(home, repo.project, (s) => {
    assert.equal(s.db.prepare("SELECT count(*) AS n FROM records").get()?.n, 1);
    assert.equal(
      s.db
        .prepare(
          "SELECT count(*) AS n FROM sessions WHERE id GLOB 'live-*' AND task IS NOT NULL",
        )
        .get()?.n,
      0,
    );
  });
});
