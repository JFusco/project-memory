import { posix } from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { request } from "../../../server/viewer/request.ts";
import { tasks } from "../../../server/viewer/tasks.ts";
import { automatic } from "../../../server/sessions/automatic.ts";
import { summarize } from "../../../server/capture/summarize.ts";

test("upgrade a totals-only store and keep reasons separate across worktrees and tasks", (t) => {
  const { home, repo, key, start, run } = fixture(t);
  const other = start("mobile", "codex", "second");
  const separate = start("mobile", "claude", "third");
  start("desktop", "claude", "fourth");
  access(home, repo.project, ({ db }) => {
    db.exec(
      "DROP TABLE baseline; DROP TABLE capture_activity; DROP TABLE skip_counts",
    );
    db.prepare("UPDATE sessions SET skipped=4 WHERE id=?").run(key);
    db.prepare("UPDATE sessions SET tree='another' WHERE id=?").run(separate);
  });
  const listTasks = () =>
    request(home, { action: "tasks", project: repo.project }) as {
      task: string;
      tree: string;
      root: string;
      skipped: number;
      skipReasons: Record<string, number>;
    }[];
  const mobile = () =>
    listTasks().find((row) => row.tree === repo.tree && row.task === "mobile")!;
  assert.equal(mobile().skipped, 4);
  assert.deepEqual(mobile().skipReasons, {});
  const observe = (eventId: string, data: object, user = key) =>
    run(
      "observe",
      {
        agent: "claude",
        native: "first",
        mode: "interactive",
        eventId,
        kind: "prompt",
        ...data,
      },
      user,
    );
  observe("1", { prompt: "violetcanary" });
  observe("2", { prompt: "fix password=violetcanary" });
  observe("3", { prompt: "fix " + "a".repeat(16000) });
  observe("4", { prompt: "  " });
  observe("5", { kind: "tool", tool: "private-violetcanary" });
  observe("6", { native: "mismatch" });
  observe(
    "7",
    { agent: "codex", native: "second", prompt: "violetcanary" },
    other,
  );
  observe("8", { prompt: "test mobile" });
  observe("8", { prompt: "test mobile" });
  const row = mobile();
  assert.equal(row.skipped, 11);
  assert.deepEqual(row.skipReasons, {
    noTopic: 2,
    privacy: 1,
    longPrompt: 1,
    emptyPrompt: 1,
    unsupportedTool: 1,
    invalidMetadata: 1,
  });
  const rows = listTasks();
  const another = rows.find(
    (row) => row.tree === "another" && row.task === "mobile",
  );
  const desktop = rows.find(
    (row) => row.tree === repo.tree && row.task === "desktop",
  );
  assert.equal(row.root, repo.root);
  assert.equal(another?.root, repo.root);
  assert.equal(another?.skipped, 0);
  assert.deepEqual(another?.skipReasons, {});
  assert.equal(desktop?.root, repo.root);
  assert.deepEqual(desktop?.skipReasons, {});
  assert.deepEqual(run("history", { query: "violetcanary" }), []);
  assert.equal((run("history") as unknown[]).length, 1);
  assert.doesNotMatch(
    JSON.stringify([rows, run("history")]),
    /violetcanary|mismatch|password/,
  );
});

test("keep skip reasons separate when the same worktree and task have different roots", (t) => {
  const { home, repo, start, run } = fixture(t);
  const moved = { ...repo, root: `${repo.root}-moved` };
  const movedKey = start("mobile", "claude", "second", moved);
  const event = {
    agent: "claude",
    mode: "interactive",
    eventId: "one",
    kind: "prompt",
  };
  run("observe", { ...event, native: "first", prompt: "violetcanary" });
  run("observe", { ...event, native: "second", prompt: "  " }, movedKey, moved);

  const rows = access(home, repo.project, tasks);
  assert.equal(rows.length, 2);
  const original = rows.find((row) => row.root === repo.root);
  const relocated = rows.find((row) => row.root === moved.root);
  assert.ok(original && relocated);
  assert.deepEqual(original.skipReasons, { noTopic: 1 });
  assert.deepEqual(relocated.skipReasons, { emptyPrompt: 1 });
  for (const row of [original, relocated]) {
    const classified = Object.values(row.skipReasons).reduce(
      (sum, count) => sum + count,
      0,
    );
    assert.equal(classified, row.skipped);
  }
});

test("automatic capture preserves only safe labels and counts rejected attempts even without saved events", (t) => {
  const { repo, home } = fixture(t);
  const send = (eventId: string, data: object) =>
    access(home, repo.project, (s) =>
      automatic(s, repo, {
        agent: "codex",
        mode: "interactive",
        native: "sample",
        eventId,
        ...data,
      }),
    );
  const task = () =>
    (
      request(home, { action: "tasks", project: repo.project }) as {
        task: string;
        skipReasons: Record<string, number>;
        skipped: number;
      }[]
    ).find((r) => r.task.startsWith("auto-codex-"))!;
  send("one", { kind: "prompt", prompt: "click .env to fix the dropdown" });
  assert.deepEqual(task().skipReasons, { privacy: 1 });
  send("two", {
    kind: "tool",
    tool: "functions.exec",
    input: "canary",
    output: "canary",
  });
  send("three", { kind: "tool", tool: "functions.exec.canary" });
  send("four", {
    kind: "prompt",
    prompt: "Why did the dropdown disappear? violetcanary",
  });
  send("five", { kind: "stop" });
  send("late", { kind: "tool", tool: "unlisted" });
  assert.equal(task().skipped, 2);
  assert.deepEqual(task().skipReasons, { privacy: 1, unsupportedTool: 1 });
  const rows = request(home, {
    action: "history",
    project: repo.project,
    tree: repo.tree,
    task: task().task,
  }) as { details: { summary: string } }[];
  assert.deepEqual(
    rows.map((r) => r.details.summary),
    ["Turn ended", "dropdown", "functions.exec"],
  );
});

test("common development prompts and tool variants retain fixed terms only", () => {
  const prompt = (prompt: unknown) => summarize({ kind: "prompt", prompt });
  assert.deepEqual(prompt(42), { reason: "invalidMetadata" });
  assert.deepEqual(prompt("  "), { reason: "emptyPrompt" });
  assert.deepEqual(prompt("Is it capturing the sessions in violetcanary?"), {
    summary: "capture session",
  });
  assert.deepEqual(
    prompt("Investigate flaky CI checks and failing deployments"),
    { summary: "investigate flaky ci checks failed deploy" },
  );
  assert.deepEqual(prompt("Can you refactor violetcanary and merge the PR?"), {
    summary: "refactor merge pull request",
  });
  assert.deepEqual(prompt("fix " + "a".repeat(1996)), { reason: "privacy" });
  assert.deepEqual(prompt("fix " + "a ".repeat(998)), { summary: "fix" });
  assert.deepEqual(prompt("fix " + "a ".repeat(7998) + "a"), {
    reason: "longPrompt",
  });
  assert.deepEqual(
    prompt("fix " + posix.join("/", "Users", "fixture", "file")),
    { reason: "privacy" },
  );
  assert.deepEqual(prompt("fix\napiKey=canary"), { reason: "privacy" });
  assert.deepEqual(
    prompt(
      "fix test fix build deploy review header mobile cache query update run search issue",
    ),
    {
      summary:
        "fix test build deploy review header mobile cache query update run search",
    },
  );
  for (const tool of [
    "write_stdin",
    "view_image",
    "WebFetch",
    "search_files",
    "run_terminal_cmd",
  ])
    assert.deepEqual(summarize({ kind: "tool", tool }), { summary: tool });
  assert.deepEqual(summarize({ kind: "tool", tool: "Read.canary" }), {
    reason: "unsupportedTool",
  });
});
