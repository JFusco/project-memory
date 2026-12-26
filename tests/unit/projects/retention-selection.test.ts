import assert from "node:assert/strict";
import { copyFileSync, existsSync, renameSync } from "node:fs";
import { join } from "node:path";
import { StatementSync } from "node:sqlite";
import { test, type TestContext } from "node:test";
import { manageWriters } from "../../../server/projects/proposal-enrollment.ts";
import {
  registrations,
  roster,
} from "../../../server/projects/proposal-registry.ts";
import { setTerminalPause } from "../../../server/projects/terminal-pause.ts";
import { readRoster } from "../../../server/store/proposal-roster.ts";
import { enrollment } from "./proposal-fixture.ts";
import { connectReports } from "../../../server/lessons/inbox/report-delivery.ts";
import {
  prepareRetention,
  previewRetention,
  activateRetention,
} from "../../../server/projects/retention-selection.ts";

const yes = () => true;
const until = () => performance.now() + 5000;
function select(t: TestContext, n: number) {
  const projects = Array.from({ length: n }, () => enrollment(t));
  const { directory, builds } = projects[0];
  const registered = projects.map(({ home, repo }) => ({
    home,
    checkout: repo.root,
    builds,
  }));
  for (const item of registered) {
    const expected = manageWriters(
      directory,
      { ...item, agents: [], action: "status" },
      yes,
    ).token;
    manageWriters(
      directory,
      { ...item, agents: ["claude"], action: "apply", expected },
      yes,
    );
  }
  const targets = registered.map(({ checkout }) => ({
    checkout,
    agent: "claude",
    build: builds.claude,
    audience: "terminal" as const,
  }));
  const preview = (batch = targets) => previewRetention(directory, batch);
  const confirm = (batch = targets) =>
    prepareRetention(directory, batch, preview(batch).token, yes);
  const release = (batch: ReturnType<typeof confirm>) =>
    activateRetention(directory, batch.pending, batch.token, yes);
  const body = () => readRoster(directory, (x) => x);
  const bind = (i: number) => {
    const { agent, checkout, build } = targets[i];
    return connectReports(
      directory,
      checkout,
      () => ({
        agent,
        checkout,
        build,
        channel: "retain",
        client: "terminal",
        foreground: true,
        excluded: false,
        primary: false,
      }),
      until(),
    );
  };
  return {
    projects,
    targets,
    directory,
    registered,
    confirm,
    preview,
    release,
    bind,
    body,
  };
}

test("one hold blocks four until an explicit narrower confirmation, then the fourth can join", (t) => {
  const { targets, directory, confirm, release, bind, body, preview } = select(
    t,
    4,
  );
  const all = confirm();
  assert.equal(all.selected.length, 4);
  assert.equal(all.pending.length, 4);
  assert.deepEqual(all.active, []);
  const before = body();
  assert.throws(() =>
    activateRetention(
      directory,
      all.pending,
      all.token,
      (target) => target.checkout !== targets[3].checkout,
    ),
  );
  assert.throws(() =>
    activateRetention(directory, all.pending.slice(0, 3), all.token, yes),
  );
  assert.equal(body(), before);
  for (let i = 0; i < 4; i++) assert.throws(() => bind(i));
  const subset = confirm(targets.slice(0, 3));
  assert.throws(() => release(all));
  release(subset);
  assert.equal(preview().active.length, 3);
  for (let i = 0; i < 3; i++) bind(i);
  assert.throws(() => bind(3));
  const last = confirm([targets[3]]);
  assert.equal(last.active.length, 3);
  assert.equal(last.pending.length, 1);
  release(last);
  assert.equal(preview().active.length, 4);
  for (let i = 0; i < 4; i++) bind(i);
});

test("decline, stale preview and a revoke never publish part of the pending selection", (t) => {
  const {
    projects,
    targets,
    directory,
    preview,
    confirm,
    release,
    bind,
    body,
  } = select(t, 3);
  const first = confirm(targets.slice(1, 2));
  release(first);
  const original = body();
  const stale = preview().token;
  assert.throws(() => prepareRetention(directory, targets, stale, () => false));
  assert.equal(body(), original);
  const pending = confirm([targets[0], targets[2]]);
  assert.throws(() => prepareRetention(directory, targets, stale, yes));
  projects[0].change("revoke", ["claude"]);
  assert.throws(() => release(pending));
  bind(1);
  assert.throws(() => bind(2));
  assert.deepEqual(
    registrations(body())
      .filter((e) => e.writers[0]?.intake?.retention)
      .map((e) => e.root),
    [targets[1].checkout],
  );
});

test("Pause preserves the active membership but retires an earlier retained connection", (t) => {
  const { projects, directory, registered, confirm, release, bind, preview } =
    select(t, 1);
  release(confirm());
  const send = bind(0);
  function pause(paused: boolean) {
    setTerminalPause(
      directory,
      {
        ...registered[0],
        expected: projects[0].status().token,
        agent: "claude",
        paused,
      },
      yes,
    );
  }
  pause(true);
  assert.throws(() => bind(0));
  pause(false);
  assert.equal(preview().active.length, 1);
  const { operation, symptom, problem, fix, check } = projects[0].raw;
  const raw = { operation, symptom, problem, fix, check };
  assert.throws(() => send(raw, yes, until()));
  assert.equal(projects[0].stored().installed, false);
  bind(0)(raw, yes, until());
  assert.equal(projects[0].stored().installed, true);
});

test("a later target changing an earlier checkout aborts publication before any subset goes live", (t) => {
  const { projects, directory, confirm, body, bind } = select(t, 2);
  const pending = confirm();
  const before = body();
  const { repo, git } = projects[0];
  let seen = 0;
  assert.throws(
    () =>
      activateRetention(directory, pending.pending, pending.token, () => {
        if (++seen === 2)
          git(
            "-C",
            repo.root,
            "commit",
            "--allow-empty",
            "-qm",
            "changed selection",
          );
        return true;
      }),
    /Changed checkout/,
  );
  assert.equal(seen, 2);
  assert.equal(body(), before);
  for (let i = 0; i < 2; i++) assert.throws(() => bind(i));
});

test("reconfirming the same batch invalidates the previous activation", (t) => {
  const { confirm, release, bind } = select(t, 1);
  const first = confirm();
  const second = confirm();
  assert.throws(() => release(first));
  assert.throws(() => bind(0));
  release(second);
  bind(0);
});

test("requalifying an active writer retires its grant and preserves another pending batch", (t) => {
  const { projects, registered, targets, confirm, release, bind, body } =
    select(t, 2);
  const first = confirm([targets[0]]);
  release(first);
  bind(0);
  const waiting = confirm([targets[1]]);
  const { builds } = registered[0];
  builds.claude = "e".repeat(64);
  projects[0].change("requalify", ["claude"]);

  const { registrations: entries, retention } = roster(body());
  const writer = entries.find((e) => e.root === targets[0].checkout)
    ?.writers[0];
  assert.equal(writer?.stamp, first.pending[0]);
  assert.equal(writer?.build, builds.claude);
  assert.deepEqual(retention?.active, []);
  assert.deepEqual(
    retention?.selected.map((c) => c.stamp),
    waiting.pending,
  );
  assert.deepEqual(retention?.pending, waiting.pending);
  assert.throws(() => bind(0), /Writer unavailable/);
  targets[0].build = builds.claude;
  assert.throws(() => bind(0), /Retention unavailable/);
});

test("a fresh preview cannot activate a batch after Pause and Resume", (t) => {
  const {
    projects,
    registered,
    directory,
    confirm,
    preview,
    release,
    bind,
    body,
  } = select(t, 1);
  const pending = confirm();
  for (const paused of [true, false])
    setTerminalPause(
      directory,
      {
        ...registered[0],
        expected: projects[0].status().token,
        agent: "claude",
        paused,
      },
      yes,
    );
  const before = body();
  const fresh = preview();
  assert.deepEqual(fresh.pending, pending.pending);
  assert.throws(() => release(pending), /Stale approval/);
  assert.throws(() => release(fresh), /Stale approval/);
  assert.equal(body(), before);
  assert.throws(() => bind(0), /Retention unavailable/);
  release(confirm());
  bind(0);
});

for (const replaceStore of [false, true]) {
  const action = replaceStore
    ? "replacing a project store"
    : "interrupting a group update";
  test(`${action} before commit keeps the prior wave and the exact pending selection`, (t) => {
    const { projects, confirm, release, bind, targets, body } = select(t, 3);
    release(confirm(targets.slice(0, 1)));
    const pending = confirm(targets.slice(1));
    const before = body();
    const { home, repo } = projects[1];
    const file = join(home, repo.project + ".sqlite");
    const original = file + ".original";
    const run = StatementSync.prototype.run;
    const hook = t.mock.method(
      StatementSync.prototype,
      "run",
      function (this: StatementSync, ...args: unknown[]) {
        const result = Reflect.apply(run, this, args);
        if (this.sourceSQL.startsWith("UPDATE roster")) {
          if (!replaceStore) throw Error("Interrupted");
          renameSync(file, original);
          copyFileSync(original, file);
        }
        return result;
      },
    );
    try {
      assert.throws(
        () => release(pending),
        replaceStore ? /Store changed/ : /Interrupted/,
      );
    } finally {
      hook.mock.restore();
      if (existsSync(original)) renameSync(original, file);
    }
    assert.equal(body(), before);
    bind(0);
    assert.throws(() => bind(1));
    assert.throws(() => bind(2));
    release(confirm(targets.slice(1)));
    for (let i = 0; i < 3; i++) bind(i);
  });
}
