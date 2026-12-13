import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { existsSync } from "node:fs";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { session } from "../../../server/sessions/bind.ts";
import { automatic } from "../../../server/sessions/automatic.ts";
import { configure, disable } from "../../../server/projects/configure.ts";

test("connect at first prompt, filter records and isolate conversations without granting access", (t) => {
  const { home, repo, run } = fixture(t);
  const send = (kind: string, native = "second", eventId = kind) =>
    access(home, repo.project, (s) =>
      automatic(s, repo, {
        agent: "claude",
        native,
        eventId,
        kind,
        mode: "interactive",
        prompt: "Review mobile layout canary",
        tool: "Read",
      }),
    );
  const read = () =>
    access(home, repo.project, ({ db }) =>
      db
        .prepare(
          "SELECT sessions.id,task,native,content FROM sessions JOIN records ON sessions.id=records.session ORDER BY records.rowid",
        )
        .all(),
    );
  send("tool");
  send("prompt", "first");
  send("stop");
  assert.deepEqual(read(), []);
  send("prompt");
  send("prompt");
  send("tool");
  send("stop");
  send("stop");
  send("tool", "second", "late");
  send("prompt", "third");
  const rows = read();
  assert.deepEqual(
    rows.map((r) => JSON.parse(String(r.content)).summary),
    ["review mobile layout", "Read", "Turn ended", "review mobile layout"],
  );
  assert.equal(rows[0].task, rows[2].task);
  assert.notEqual(rows[0].task, rows[3].task);
  assert.doesNotMatch(JSON.stringify(rows), /canary|second|third/);
  assert.throws(() =>
    access(home, repo.project, (s) => session(s, repo, String(rows[0].id))),
  );
  assert.deepEqual(run("history"), []);
});
test("turn capture stops at opt-out, including a policy change between events", (t) => {
  const { home, repo } = fixture(t, false);
  const send = (kind: string) =>
    access(home, repo.project, (s) =>
      automatic(s, repo, {
        agent: "codex",
        native: "desktop",
        eventId: kind,
        kind,
        mode: "interactive",
        prompt: "Review mobile",
        tool: "Read",
      }),
    );
  const count = () =>
    access(
      home,
      repo.project,
      (s) => s.db.prepare("SELECT COUNT(*) AS n FROM records").get()?.n,
    );
  send("prompt");
  assert.equal(count(), 0);
  configure(home, repo, true);
  send("prompt");
  configure(home, repo, false);
  configure(home, repo, true);
  send("tool");
  assert.equal(count(), 1);
  access(home, repo.project, disable);
  send("prompt");
  assert.equal(count(), 1);
});
test("a local hook checks the approved tree, workspace and foreground user before creating any automatic session", (t) => {
  const { home, repo, init, root } = fixture(t);
  const other = init("beta");
  configure(home, other, true);
  const send = (
    fields: Record<string, unknown>,
    cwd = repo.root,
    entry = "cli",
  ) =>
    execFileSync(
      process.execPath,
      [
        "--disable-warning=ExperimentalWarning",
        resolve("server/cli.ts"),
        "auto-hook",
        repo.tree,
        "claude",
      ],
      {
        cwd,
        env: {
          PATH: process.env.PATH,
          PROJECT_MEMORY_HOME: home,
          CLAUDE_CODE_ENTRYPOINT: entry,
        },
        input: JSON.stringify({
          cwd,
          session_id: "new",
          hook_event_name: "UserPromptSubmit",
          prompt: "Verify layout",
          ...fields,
        }),
      },
    );
  const count = (id: string) =>
    access(
      home,
      id,
      (s) =>
        s.db
          .prepare("SELECT COUNT(*) AS n FROM sessions WHERE id LIKE 'auto-%'")
          .get()?.n,
    );
  send({ session_id: "" });
  send({ is_background_agent: true });
  send({ agent_id: "worker" });
  send({ is_reviewer: true });
  send({ workspace_roots: [repo.root, other.root] });
  send({}, repo.root, "sdk-cli");
  send({}, other.root);
  assert.equal(count(repo.project), 0);
  assert.equal(count(other.project), 0);
  const fresh = init("unapproved");
  send({ cwd: fresh.root }, join(root, "unapproved"));
  assert.equal(existsSync(join(home, fresh.project + ".sqlite")), false);
  send({});
  assert.equal(count(repo.project), 1);
});
