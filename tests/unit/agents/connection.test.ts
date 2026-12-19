import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { renameSync } from "node:fs";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { fixture } from "../../fixture.ts";
import { connect } from "../../../server/agents/connection.ts";
import { configure, disable } from "../../../server/projects/configure.ts";
import { access } from "../../../server/store/access.ts";

function peer(t: TestContext, cwd: string) {
  const child = spawn(process.execPath, ["-e", "process.stdin.resume()"], {
    cwd,
    env: {},
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const finished = once(child, "exit");
      child.kill();
      await finished;
    }
  });
  return child;
}

function approval(cwd: string, native = "test") {
  return {
    cwd,
    native,
    agent: "codex",
    provider: "fixture",
    mode: "interactive",
    role: "primary",
  };
}

test("one transport per approved chat, with concurrent independent chats", (t) => {
  const { repo, home, root, git } = fixture(t, false);
  const one = peer(t, repo.root),
    two = peer(t, repo.root);
  const proof = approval(repo.root);
  const live = connect(home, repo, one, () => proof);
  live.verify(one);
  assert.throws(() => live.verify(two), /unavailable/);
  assert.throws(
    () => connect(home, repo, one, () => approval(repo.root, "new")),
    /already used/,
  );
  assert.throws(() => connect(home, repo, two, () => proof), /UNIQUE/);
  assert.throws(
    () => connect(home, repo, two, () => proof, one),
    /Unconfirmed termination/,
  );
  assert.throws(
    () => connect(home, repo, two, () => undefined),
    /Interactive connection/,
  );
  const worker = { ...proof, role: "worker" };
  assert.throws(
    () => connect(home, repo, two, () => worker),
    /Interactive connection/,
  );
  const linked = join(root, "linked");
  git("-C", repo.root, "worktree", "add", "--detach", linked);
  assert.throws(
    () => connect(home, repo, two, () => approval(linked, "new")),
    /Different checkout/,
  );
  const second = approval(repo.root, "independent");
  const other = connect(home, repo, two, () => second);
  live.verify(one);
  other.verify(two);
  proof.native = "different";
  assert.throws(() => live.verify(one), /unavailable/);
  proof.native = "test";
  assert.throws(() => live.verify(one), /unavailable/);
  other.verify(two);
  second.cwd = linked;
  assert.throws(() => other.verify(two), /unavailable/);
});

test("provider changes and project revocation are terminal for the old connection", (t) => {
  const { repo, home } = fixture(t, false);
  const one = peer(t, repo.root),
    two = peer(t, repo.root);
  const proof = approval(repo.root);
  const first = connect(home, repo, one, () => proof);
  const other = connect(home, repo, two, () => approval(repo.root, "other"));
  proof.provider = "different";
  assert.throws(() => first.verify(one), /unavailable/);
  access(home, repo.project, disable);
  configure(home, repo);
  assert.throws(() => other.verify(two), /unavailable/);
  assert.throws(
    () => connect(home, repo, two, () => approval(repo.root, "other")),
    /already used/,
  );
  const three = peer(t, repo.root);
  connect(home, repo, three, () => approval(repo.root, "other")).verify(three);
});

test("a disconnected pipe has no access even if its process survives", async (t) => {
  const { repo, home } = fixture(t, false);
  const source = peer(t, repo.root),
    fresh = peer(t, repo.root);
  const verify = () => approval(repo.root);
  const live = connect(home, repo, source, verify);
  live.verify(source);
  source.stdout.destroy();
  assert.throws(() => live.verify(source), /Interactive connection/);
  assert.throws(
    () => connect(home, repo, fresh, verify, source),
    /Unconfirmed termination/,
  );
  const exit = once(source, "exit");
  source.stdin.end();
  await exit;
  assert.throws(() => live.verify(source), /unavailable/);
  connect(home, repo, fresh, verify).verify(fresh);
});

test("only witnessed exit can replace the exact reservation when cleanup failed", async (t) => {
  const { repo, home } = fixture(t, false);
  const source = peer(t, repo.root),
    fresh = peer(t, repo.root),
    different = peer(t, repo.root);
  const verify = () => approval(repo.root);
  const live = connect(home, repo, source, verify);
  const file = join(home, repo.project + ".sqlite");
  renameSync(file, file + ".offline");
  try {
    const exit = once(source, "exit");
    source.kill("SIGKILL");
    await exit;
  } finally {
    renameSync(file + ".offline", file);
  }
  assert.throws(() => live.verify(source), /unavailable/);
  assert.throws(() => connect(home, repo, fresh, verify), /UNIQUE/);
  assert.throws(
    () =>
      connect(
        home,
        repo,
        different,
        () => approval(repo.root, "other"),
        source,
      ),
    /Different connection/,
  );
  const replacement = connect(home, repo, fresh, verify, source);
  replacement.verify(fresh);
  assert.throws(
    () => connect(home, repo, different, verify, source),
    /Connection changed/,
  );
  replacement.verify(fresh);
});
