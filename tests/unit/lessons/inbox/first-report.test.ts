import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { decideLesson } from "../../../../server/lessons/inbox/decide.ts";
import { retainReport } from "../../../../server/lessons/inbox/report.ts";
import {
  connectRetention,
  type RetentionSender,
} from "../../../../server/lessons/inbox/retention.ts";
import { reviewTargets } from "../../../../server/lessons/inbox/review.ts";
import {
  learningEpoch,
  setLearning,
} from "../../../../server/projects/learning.ts";
import { manageWriters } from "../../../../server/projects/proposal-enrollment.ts";
import {
  encodeRoster,
  registrations,
} from "../../../../server/projects/proposal-registry.ts";
import { localReview } from "../../../../server/sessions/local-review.ts";
import { access, type Store } from "../../../../server/store/access.ts";
import { hasDrafts } from "../../../../server/store/drafts.ts";
import {
  readRoster,
  withRoster,
} from "../../../../server/store/proposal-roster.ts";
import { read } from "../../../../server/store/read.ts";
import { setup } from "../../sessions/chat.ts";
import { layout } from "../../store/rehearsal/layout.ts";

const raw = {
  operation: "import",
  symptom: "incomplete-result",
  problem: "Missing the second page",
  fix: "Follow the continuation link",
  check: "Compared both page totals",
};
const yes = () => true;

function seedDraft(p: ReturnType<typeof setup>, variant: string) {
  const author = p.open();
  author.save(
    author.choose(author.list().start).receipt,
    "Count both batches",
    "Batch totals",
  );
  author.close();
  if (variant === "grant") {
    const writer = p.open("claude");
    const selected = writer.choose(writer.list().choices[0].choice);
    assert.ok(
      writer.save(selected.receipt, "Check the missing rows").reviewRequired,
    );
    writer.close();
  } else {
    const review = localReview(p.home, p.repo, Date.now);
    try {
      const write = review.select(0).progress(yes);
      assert.ok(write({ next: "Check the missing rows" }, yes));
    } finally {
      review.close();
    }
  }
}

function existingState({ db }: Store) {
  return {
    sessions: db.prepare("SELECT * FROM sessions").all(),
    tasks: db.prepare("SELECT * FROM handoff_selection").all(),
    titles: db.prepare("SELECT * FROM handoff_titles").all(),
    records: db.prepare("SELECT * FROM records").all(),
    grants: db.prepare("SELECT * FROM handoff_grants").all(),
    learning: db.prepare("SELECT * FROM lesson_policy").all(),
    drafts: hasDrafts(db)
      ? db.prepare("SELECT * FROM handoff_drafts").all()
      : [],
  };
}

function prepare(t: TestContext, version: number, variant = "absent") {
  const p = setup(t);
  const { home, repo } = p;
  const { project, root: checkout, revision } = repo;
  const directory = join(p.root, "installation");
  mkdirSync(directory, { mode: 0o700 });
  const epoch = p.store((s) => {
    layout(s.db, version, "absent");
    setLearning(s, project, true);
    return learningEpoch(s, project)!;
  });
  if (variant !== "absent") seedDraft(p, variant);
  const scope = { ...repo, home, epoch };
  const target = { home, checkout, builds: { claude: "a".repeat(64) } };
  const { token } = manageWriters(
    directory,
    { ...target, agents: [], action: "status" },
    yes,
  );
  manageWriters(
    directory,
    { ...target, agents: ["claude"], action: "apply", expected: token },
    yes,
  );
  const caller: RetentionSender = {
    agent: "claude",
    checkout,
    build: target.builds.claude,
    channel: "retain",
    client: "terminal",
    foreground: true,
    excluded: false,
    primary: false,
  };
  const published = withRoster(directory, true, (lock) => {
    const list = registrations(lock.body);
    const writer = list[0].writers[0];
    const generation = randomUUID(),
      group = randomUUID();
    writer.intake = {
      generation,
      paused: false,
      retention: { group, audience: "terminal" },
    };
    lock.publish(encodeRoster(list));
    return { stamp: writer.stamp, generation, group, active: true };
  });
  function send(
    mode: "normal" | "interrupt" | "revoke" = "normal",
    now = Date.now(),
  ) {
    const until = performance.now() + 15000;
    const authorized = connectRetention(
      directory,
      checkout,
      () => caller,
      () => published,
      until,
    );
    authorized(
      until,
      yes,
      (s, origin, group) => {
        retainReport(s, origin, group, raw, until);
        if (mode === "interrupt") throw Error("Interrupted first report");
        if (mode === "revoke") published.active = false;
      },
      () => now,
    );
  }
  function restart(now = Date.now(), suppressed = false) {
    const input = { directory, caller, published, raw, now, suppressed };
    execFileSync(
      process.execPath,
      [
        "--disable-warning=ExperimentalWarning",
        "--input-type=module",
        "-e",
        `
        import assert from "node:assert/strict";
        import { readFileSync } from "node:fs";
        import { connectRetention } from "./server/lessons/inbox/retention.ts";
        import { retainReport } from "./server/lessons/inbox/report.ts";
        const { directory, caller, published, raw, now, suppressed } =
          JSON.parse(readFileSync(0, "utf8"));
        const until = performance.now() + 15000;
        const submit = connectRetention(
          directory, caller.checkout, () => caller, () => published, until,
        );
        const send = () => submit(until, () => true,
          (s, origin, group) => retainReport(s, origin, group, raw, until),
          () => now,
        );
        if (suppressed) assert.throws(send, /Report unavailable/);
        else send();`,
      ],
      {
        cwd: new URL("../../../../", import.meta.url),
        input: JSON.stringify(input),
        env: { HOME: p.root, PATH: process.env.PATH },
        timeout: 30000,
      },
    );
  }
  const inspect = <T>(fn: (s: Store) => T) => read(home, project, fn);
  const page = (s: Store) =>
    reviewTargets(s, scope, revision, "saved", 0)!.targets;
  return {
    directory,
    published,
    home,
    project,
    scope,
    revision,
    inspect,
    page,
    send,
    restart,
  };
}

for (const version of [5, 6, 7]) {
  test(
    "interrupted or revoked first reports leave layout " + version + " intact",
    (t) => {
      const { directory, published, send, inspect } = prepare(t, version);
      const snapshot = () => ({
        roster: readRoster(directory, (b) => b),
        state: inspect(existingState),
        schema: inspect(({ db }) =>
          db.prepare("SELECT name,sql FROM sqlite_schema ORDER BY name").all(),
        ),
        version: inspect(
          ({ db }) => db.prepare("PRAGMA user_version").get()?.user_version,
        ),
      });
      const before = snapshot();
      assert.equal(before.version, version);
      assert.throws(() => send("interrupt"), /Interrupted first report/);
      assert.deepEqual(snapshot(), before);
      assert.throws(() => send("revoke"), /Retention unavailable/);
      assert.equal(published.active, false);
      assert.throws(() => send(), /Retention unavailable/);
      assert.deepEqual(snapshot(), before);
    },
  );
  for (const variant of ["absent", "grant", "local"]) {
    test(`layout ${version} with ${variant} drafts preserves a single receipt across restart`, (t) => {
      const { inspect, published, send, restart, page } = prepare(
        t,
        version,
        variant,
      );
      const before = inspect(existingState);
      assert.equal(
        inspect(
          ({ db }) => db.prepare("PRAGMA user_version").get()?.user_version,
        ),
        version,
      );
      assert.equal(before.drafts.length, variant === "absent" ? 0 : 1);
      send();
      const first = inspect(page);
      assert.equal(first.length, 1);
      assert.partialDeepStrictEqual(first[0].item, raw);
      assert.match(first[0].receipt!, /^[a-f0-9]{64}$/);
      restart();
      assert.deepEqual(inspect(page), first);
      assert.deepEqual(inspect(existingState), before);
      inspect(({ db }) => {
        assert.equal(
          db.prepare("PRAGMA user_version").get()?.user_version,
          version + 3,
        );
        assert.deepEqual(
          db
            .prepare("SELECT stamp FROM proposal_writers")
            .all()
            .map((r) => r.stamp),
          [published.stamp],
        );
        for (const table of [
          "lesson_pending",
          "lesson_candidates",
          ...(version >= 6 ? ["lesson_proofs"] : []),
          ...(version === 7 ? ["lesson_shares"] : []),
        ])
          assert.equal(db.prepare("SELECT 1 FROM " + table).get(), undefined);
        for (const table of ["lesson_saved", "lesson_origin"])
          assert.equal(
            db.prepare("SELECT count(*) n FROM " + table).get()?.n,
            1,
          );
      });
    });
  }
}

test("Forget suppresses a restarted report for 30 days, then withdrawal clears new markers", (t) => {
  const { send, restart, inspect, page, home, project, scope, revision } =
    prepare(t, 5);
  const now = Date.now();
  const forget = (when: number) =>
    access(
      home,
      project,
      (s) => {
        const [save] = page(s);
        assert.equal(
          decideLesson(s, scope, revision, "saved", 0, save.item.ref, {
            action: "forget",
          }),
          "done",
        );
        return save;
      },
      false,
      when,
    );
  send("normal", now);
  const first = forget(now);
  const expires = now + 30 * 86400000;
  restart(expires - 1, true);
  inspect(({ db }) => {
    assert.equal(db.prepare("SELECT 1 FROM lesson_saved").get(), undefined);
    assert.equal(db.prepare("SELECT 1 FROM lesson_origin").get(), undefined);
    assert.deepEqual(
      { ...db.prepare("SELECT * FROM lesson_suppression").get() },
      { id: first.key, forgotten: now },
    );
  });
  restart(expires);
  const later = forget(expires);
  assert.notEqual(later.receipt, first.receipt);
  assert.notEqual(later.token, first.token);
  access(
    home,
    project,
    (s) => {
      assert.equal(
        s.db.prepare("SELECT count(*) n FROM lesson_suppression").get()?.n,
        1,
      );
      setLearning(s, project, false);
      assert.equal(
        s.db.prepare("SELECT 1 FROM lesson_suppression").get(),
        undefined,
      );
    },
    false,
    expires,
  );
});
