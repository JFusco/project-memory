import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { request } from "../../../server/viewer/request.ts";
import { summarize } from "../../../server/capture/summarize.ts";
import { observe } from "../../../server/capture/observe.ts";
import { session } from "../../../server/sessions/bind.ts";
import { activity } from "../../../server/viewer/activity.ts";

test("long prompts retain bounded context and cannot hide a sensitive ending", () => {
  const filter = (prompt: string) => summarize({ kind: "prompt", prompt });
  const start =
    "Goal review mobile keyboard focus component tests build branch release issue deployment. ";
  const end =
    "We decided to fix the menu. Must verify contrast. Next step rollback";
  const body = start.padEnd(16000 - end.length, ".") + end;
  const result = filter(body);
  assert.ok("summary" in result);
  assert.match(
    result.summary,
    /^intent decision constraint next step review .*rollback$/,
  );
  assert.equal(result.summary.split(" ").length, 12);
  assert.deepEqual(filter(body + "!"), { reason: "longPrompt" });
  assert.deepEqual(filter("fix".padEnd(2001, ".")), { summary: "fix" });
  assert.deepEqual(filter("fix".padEnd(15975, ".") + "\napiKey=violetcanary"), {
    reason: "privacy",
  });
  assert.deepEqual(filter("we agreed violetcanary"), { reason: "noTopic" });
});

test("upgrade and count only the selected scope by local day, version and size without payloads", (t) => {
  const { home, repo, key, start, run } = fixture(t);
  const second = start("mobile", "codex", "second");
  const other = start("mobile", "claude", "relocated");
  const scoped = { tree: repo.tree, task: "mobile" };
  const read = () =>
    request(home, {
      action: "activity",
      project: repo.project,
      ...scoped,
      root: repo.root,
    }) as Array<{
      outcome: string;
      band: string;
      total: number;
      collector: number;
      day: string;
    }>;
  access(home, repo.project, ({ db }) => {
    db.exec("DROP TABLE baseline; DROP TABLE capture_activity");
    db.prepare("UPDATE sessions SET skipped=30 WHERE id=?").run(key);
  });
  assert.deepEqual(read(), []);
  const send = (
    eventId: string,
    prompt: string,
    user = key,
    native = "first",
    agent = "claude",
  ) =>
    run(
      "observe",
      { kind: "prompt", eventId, agent, native, prompt, mode: "interactive" },
      user,
    );
  send("a", "fix".padEnd(2000, "."));
  send("a", "fix".padEnd(2000, "."));
  send("b", "test".padEnd(8000, "."), second, "second", "codex");
  send("c", "test".padEnd(8001, "."));
  send("d", "test".padEnd(16001, "."));
  send("e", "test".padEnd(3500, ".") + " password=violetcanary");
  send("f", "violetcanary", other, "relocated");
  run("observe", {
    agent: "claude",
    native: "first",
    eventId: "z",
    mode: "interactive",
    kind: "tool",
    tool: "violetcanary",
  });
  access(home, repo.project, ({ db }) => {
    db.prepare("UPDATE sessions SET root='other' WHERE id=?").run(other);
  });
  const rows = read();
  assert.deepEqual(
    rows.map((r) => [r.outcome, r.band, r.total]).sort(),
    [
      ["longPrompt", "over16k", 1],
      ["privacy", "to8k", 1],
      ["saved", "to16k", 1],
      ["saved", "to8k", 1],
      ["saved", "upTo2k", 1],
      ["unsupportedTool", "", 1],
    ].sort(),
  );
  assert.ok(rows.every((r) => r.collector === 2));
  access(home, repo.project, ({ db }) => {
    db.prepare("UPDATE capture_activity SET collector=3 WHERE session=?").run(
      second,
    );
  });
  assert.deepEqual(
    read()
      .filter((row) => row.collector === 3)
      .map((row) => row.band),
    ["to8k"],
  );
  assert.doesNotMatch(JSON.stringify(rows), /violetcanary|first|second/);
  const tasks = request(home, { action: "tasks", project: repo.project }) as {
    skipped: number;
    root: string;
  }[];
  assert.equal(tasks.find((x) => x.root === repo.root)?.skipped, 33);
});

test("daily aggregates expire on the thirtieth local midnight and preserve lifetime skips", (t) => {
  const { repo, home, key } = fixture(t);
  const read = (date: number, write = false) =>
    access(
      home,
      repo.project,
      (s) => {
        const user = session(s, repo, key);
        if (write)
          observe(s, user, repo.revision, {
            agent: "claude",
            native: "first",
            eventId: "one",
            mode: "interactive",
            kind: "prompt",
            prompt: " ",
          });
        return {
          days: activity(s, user, repo.root).map((r) => r.day),
          count: s.db
            .prepare("SELECT count(*) AS n FROM capture_activity")
            .get()?.n,
          skips: s.db
            .prepare("SELECT skipped FROM sessions WHERE id=?")
            .get(key)?.skipped,
        };
      },
      false,
      new Date(2026, 2, date, 23, 59).getTime(),
    );
  assert.deepEqual(read(1, true), { days: ["2026-03-01"], count: 1, skips: 1 });
  assert.deepEqual(read(30), { days: ["2026-03-01"], count: 1, skips: 1 });
  assert.deepEqual(read(31), { days: [], count: 0, skips: 1 });
});
