import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { copyFileSync, renameSync } from "node:fs";
import { test, type TestContext } from "node:test";
import {
  connectRetention,
  type RetentionSender,
} from "../../../../server/lessons/inbox/retention.ts";
import { setProposalWriter } from "../../../../server/projects/proposal-writers.ts";
import { setLearning } from "../../../../server/projects/learning.ts";
import {
  encodeRoster,
  registrations,
} from "../../../../server/projects/proposal-registry.ts";
import { access } from "../../../../server/store/access.ts";
import { storeFile } from "../../../../server/store/file.ts";
import { withRoster } from "../../../../server/store/proposal-roster.ts";
import { enrollment } from "../../projects/proposal-fixture.ts";

const until = () => performance.now() + 5000;
const yes = () => true;

function setup(t: TestContext, agent = "claude") {
  const f = enrollment(t);
  const { directory, repo, builds } = f;
  builds.codex = "c".repeat(64);
  f.change("apply", [agent]);
  const caller: RetentionSender = {
    agent,
    build: builds[agent],
    checkout: repo.root,
    channel: "retain",
    client: "terminal",
    foreground: true,
    excluded: false,
    primary: false,
  };
  const group: string = randomUUID();
  const generation: string = randomUUID();
  function grant(
    paused = false,
    audience: "terminal" | "primary" = "terminal",
    id = generation,
  ) {
    return withRoster(directory, true, (lock) => {
      const list = registrations(lock.body);
      const writer = list[0].writers[0];
      writer.intake = {
        generation: id,
        paused,
        retention: { group, audience },
      };
      lock.publish(encodeRoster(list));
      return writer.stamp;
    });
  }
  const published = { stamp: "", group, generation, active: true };
  const bind = (live: () => RetentionSender | undefined = () => caller) =>
    connectRetention(directory, repo.root, live, () => published, until());
  return { ...f, caller, grant, bind, published };
}

test("an ordinary approved writer cannot retain and a pending or unrelated wave cannot activate it", (t) => {
  const { bind, grant, published, stored } = setup(t);
  assert.throws(() => bind());
  published.stamp = grant();
  for (const key of ["stamp", "generation", "group"] as const) {
    const value = published[key];
    published[key] = randomUUID();
    assert.throws(() => bind());
    published[key] = value;
  }
  published.active = false;
  assert.throws(() => bind());
  assert.equal(stored().installed, false);
});

for (const agent of ["claude", "codex"]) {
  test(
    agent +
      " needs a signed foreground terminal despite shared Desktop settings",
    (t) => {
      const { caller, bind, grant, published } = setup(t, agent);
      published.stamp = grant();
      assert.throws(() => bind(() => undefined));
      for (const mismatch of [
        { client: "desktop" },
        { channel: "review" },
        { channel: "read" },
        { excluded: true },
        { foreground: false },
        { build: "e".repeat(64) },
        { checkout: caller.checkout + "-other" },
      ] as const)
        assert.throws(() => bind(() => ({ ...caller, ...mismatch })));
      assert.equal(
        bind()(until(), yes, (_, origin) => origin.agent),
        agent,
      );
      grant(false, "primary");
      assert.throws(() => bind());
      caller.primary = true;
      assert.equal(
        bind()(until(), yes, (_, origin) => origin.stamp),
        published.stamp,
      );
    },
  );
}

test("pause, generation changes and revocation retire even a previously authorized writer", (t) => {
  const { bind, grant, published, change } = setup(t);
  published.stamp = grant();
  const old = bind();
  grant(true);
  assert.throws(() => old(until(), yes, yes));
  assert.throws(() => bind());
  published.generation = randomUUID();
  grant(false, "terminal", published.generation);
  assert.throws(() => old(until(), yes, yes));
  const fresh = bind();
  assert.equal(fresh(until(), yes, yes), true);
  change("revoke", ["claude"]);
  assert.throws(() => fresh(until(), yes, yes));
});

test("the sender and publication must still be current at reservation and commit", (t) => {
  const { bind, grant, published, caller, stored, home, repo } = setup(t);
  published.stamp = grant();
  const send = bind();
  access(home, repo.project, ({ db }) =>
    db.exec("INSERT INTO deliveries VALUES('sentinel',1)"),
  );
  let ran = false;
  assert.throws(() =>
    send(
      until(),
      () => {
        caller.excluded = true;
        return true;
      },
      () => {
        ran = true;
      },
    ),
  );
  assert.equal(ran, false);
  caller.excluded = false;
  assert.throws(() =>
    send(until(), yes, () => {
      ran = true;
      published.active = false;
    }),
  );
  assert.equal(ran, true);
  assert.ok(stored().sentinel);
});

for (const cause of ["epoch", "folder", "checkout", "membership"]) {
  test("retention refuses a changed " + cause + " before reserving", (t) => {
    const { bind, grant, published, repo, home, connect, raw, origin, stored } =
      setup(t);
    published.stamp = grant();
    connect()(raw, yes, yes);
    assert.equal(stored().copies.length, 1);
    const send = bind();
    if (cause === "folder") {
      const { file } = storeFile(home, repo.project, false);
      renameSync(file, file + ".old");
      copyFileSync(file + ".old", file);
    } else if (cause === "checkout") {
      renameSync(repo.root, repo.root + "-old");
    } else
      access(home, repo.project, (s) => {
        if (cause === "membership")
          setProposalWriter(
            s,
            { ...origin, provider: "pm.local.claude" },
            false,
          );
        else {
          setLearning(s, repo.project, false);
          setLearning(s, repo.project, true);
        }
      });
    let reserved = false;
    assert.throws(() => send(until(), () => (reserved = true), yes));
    assert.equal(reserved, false);
  });
}

for (const cause of [
  "sender",
  "publication",
  "membership",
  "checkout",
  "epoch",
  "folder",
]) {
  test(
    "a changed " + cause + " before commit rolls back the reserved write",
    (t) => {
      const {
        bind,
        grant,
        published,
        caller,
        stored,
        connect,
        raw,
        home,
        repo,
      } = setup(t);
      published.stamp = grant();
      connect()(raw, yes, yes);
      const before = stored();
      assert.equal(before.copies.length, 1);
      const send = bind();
      const file = storeFile(home, repo.project, false).file;
      let attempted = false;
      try {
        assert.throws(() =>
          send(until(), yes, (s, origin) => {
            s.db.exec("INSERT INTO deliveries VALUES('sentinel',1)");
            if (cause === "sender") caller.client = "desktop";
            if (cause === "publication") published.active = false;
            if (cause === "membership") setProposalWriter(s, origin, false);
            if (cause === "checkout") renameSync(repo.root, repo.root + "-old");
            if (cause === "epoch") setLearning(s, repo.project, false);
            if (cause === "folder") renameSync(file, file + ".displaced");
            attempted = true;
          }),
        );
      } finally {
        if (cause === "folder" && attempted)
          renameSync(file + ".displaced", file);
      }
      assert.equal(attempted, true);
      assert.deepEqual(stored(), before);
    },
  );
}
