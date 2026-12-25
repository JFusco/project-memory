import assert from "node:assert/strict";
import { test } from "node:test";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { configure } from "../../../server/projects/configure.ts";
import { digest } from "../../../server/projects/identity.ts";
import { forget } from "../../../server/retention/forget.ts";
import { fixture } from "../../fixture.ts";
import { dashboard } from "../../../server/viewer/dashboard.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { candidateFixture, example } from "./fixture.ts";
import { proofFixture, rule } from "./proof.ts";
import { sharing } from "./sharing/fixture.ts";

const input = (p: ReturnType<typeof fixture>) => ({
  action: "lessons",
  checkout: p.repo.root,
  source: p.home,
});
const off = { learning: false, withheld: 0, items: [] };
const empty = { learning: true, withheld: 0, items: [] };

function addCandidates(p: ReturnType<typeof candidateFixture>, count: number) {
  p.store(({ db }) => {
    const add = db.prepare(
      `INSERT INTO records(id,session,kind,content,revision,created,status)
       SELECT ?,session,kind,content,revision,created,status FROM records WHERE id=?`,
    );
    const keep = db.prepare(
      `INSERT INTO lesson_candidates(source,attempt,operation,symptom,created)
       SELECT ?,?,operation,symptom,created FROM lesson_candidates WHERE source=?`,
    );
    for (let n = 0; n < count; n++) {
      const id = randomUUID();
      add.run(id, p.source);
      keep.run(id, randomUUID(), p.source);
    }
  });
}

test("a legacy dashboard has no learning and cannot be upgraded by browsing", (t) => {
  const p = fixture(t);
  const path = join(p.home, p.repo.project + ".sqlite");
  const before = readFileSync(path);
  assert.deepEqual(dashboard(input(p)), { ok: false, state: "unsupported" });
  assert.deepEqual(readFileSync(path), before);
});

test("an explicit source shows only validated fields for this checkout, without writing or selecting", (t) => {
  const p = candidateFixture(t);
  const request = input(p);
  assert.deepEqual(dashboard(request).data?.value, empty);
  assert.equal(p.submit(), "candidate");
  const path = join(p.home, p.repo.project + ".sqlite");
  const before = readFileSync(path);
  const created = p.store(
    (s) => s.db.prepare("SELECT created FROM lesson_candidates").get()!.created,
  ) as number;
  const expected = {
    operation: example.operation,
    symptom: example.symptom,
    failed: example.failed,
    resolution: example.resolution,
    reportedCheck: example.reportedCheck,
    agent: "codex",
    created,
    checked: null,
    evidence: "reported",
    sameRevision: true,
    approvals: 0,
  };
  const first = dashboard(request);
  assert.deepEqual(first.data?.value, {
    learning: true,
    withheld: 0,
    items: [expected],
  });
  assert.equal(dashboard({ ...request, task: p.scope.task }).ok, false);
  assert.deepEqual(
    dashboard(request, created + 30 * 86400000).data?.value,
    empty,
  );
  assert.deepEqual(readFileSync(path), before);
  assert.equal(p.store(p.count), 1);
  const other = join(p.root, "sibling");
  p.git("-C", p.repo.root, "worktree", "add", "--detach", other);
  assert.deepEqual(
    dashboard({ ...request, checkout: other }).data?.value,
    empty,
  );
  p.git("-C", p.repo.root, "commit", "--allow-empty", "-qm", "new");
  assert.equal(
    dashboard({ ...request, revisionId: first.data!.revisionId }).state,
    "checkout-changed",
  );
  assert.deepEqual(dashboard(request).data?.value, {
    learning: true,
    withheld: 0,
    items: [{ ...expected, sameRevision: false }],
  });
  p.store((s) => setLearning(s, p.repo.project, false));
  assert.deepEqual(dashboard(request).data?.value, off);
});

test("a proof recorded before the snapshot is checked against the snapshot clock", (t) => {
  const p = proofFixture(t);
  assert.equal(p.submit(), "candidate");
  const started = Date.now();
  let now = started;
  // Record a proof between the initial clock sample and the read snapshot.
  const clock = t.mock.method(Date, "now", () => {
    if (now === started) {
      now++;
      assert.equal(p.verify(), "verified");
      return started;
    }
    return now;
  });
  const reply = dashboard(input(p));
  clock.mock.restore();
  assert.ok(reply.ok && reply.data);
  const { items } = reply.data.value as {
    items: { approvals: number; evidence: string; checked: number }[];
  };
  assert.equal(items.length, 1);
  assert.equal(items[0].checked, started + 1);
  assert.equal(items[0].evidence, "verified");
  assert.equal(items[0].approvals, 0);
  assert.deepEqual(dashboard(input(p), started).data?.value, {
    ...empty,
    items: [{ ...items[0], checked: null, evidence: "unavailable" }],
  });
});

test("recorded approvals are bounded, separate from proof and disappear on dispute", (t) => {
  const { a, b, approve, revoke, read } = sharing(t);
  const snapshot = () =>
    dashboard(input(a)).data!.value as {
      items: { approvals: number; evidence: string; checked: number }[];
    };
  assert.equal(snapshot().items[0].evidence, "verified");
  assert.equal(snapshot().items[0].approvals, 0);
  assert.ok(approve());
  const [item] = snapshot().items;
  assert.ok(item.checked > 0);
  assert.equal(item.approvals, 1);
  assert.ok(approve());
  assert.equal(snapshot().items[0].approvals, 1);
  assert.ok(revoke());
  assert.equal(snapshot().items[0].approvals, 0);
  assert.ok(approve());
  b.store((s) => setLearning(s, b.repo.project, false));
  b.store((s) => setLearning(s, b.repo.project, true));
  assert.equal(snapshot().items[0].approvals, 1);
  assert.deepEqual(read().hints, []);
  const addApprovals = (count: number) =>
    a.store(({ db }) => {
      const insert = db.prepare("INSERT INTO lesson_shares VALUES(?,?,?)");
      for (let n = 0; n < count; n++)
        insert.run(
          a.source,
          digest(randomUUID()),
          digest("synthetic approval"),
        );
    });
  addApprovals(19);
  assert.equal(snapshot().items[0].approvals, 20);
  addApprovals(1);
  assert.deepEqual(dashboard(input(a)), { ok: false, state: "unavailable" });
  assert.equal(
    a.verify({
      ...rule,
      measure: (target) => ({ target, expected: 2, before: 2, after: 2 }),
    }),
    "disputed",
  );
  assert.equal(snapshot().items[0].evidence, "disputed");
  assert.equal(snapshot().items[0].approvals, 0);
});

test("an invalid check time is unavailable and changing commits leaves historical proof intact", (t) => {
  const p = proofFixture(t);
  p.submit();
  p.verify();
  p.git("-C", p.repo.root, "commit", "--allow-empty", "-qm", "new");
  const result = dashboard(input(p)).data!.value as {
    items: { evidence: string; sameRevision: boolean }[];
  };
  assert.equal(result.items[0].evidence, "verified");
  assert.equal(result.items[0].sameRevision, false);
  const unavailable = {
    ...result.items[0],
    checked: null,
    evidence: "unavailable",
  };
  for (const checked of [
    "(SELECT created-1 FROM lesson_candidates)",
    "9223372036854775807",
    "-9223372036854775808",
  ]) {
    p.store(({ db }) =>
      db.exec(`UPDATE lesson_proofs SET checked=${checked},disputed=0`),
    );
    assert.deepEqual(dashboard(input(p)).data?.value, {
      ...empty,
      items: [unavailable],
    });
    p.store(({ db }) => db.exec("UPDATE lesson_proofs SET disputed=1"));
    assert.deepEqual(dashboard(input(p)).data?.value, {
      ...empty,
      items: [{ ...unavailable, evidence: "disputed" }],
    });
  }
});

test("invalid metadata is withheld and correcting the original removes its report", (t) => {
  const p = proofFixture(t);
  p.submit();
  p.verify();
  p.store((s) =>
    s.db.exec("UPDATE lesson_candidates SET symptom='unrecognized'"),
  );
  assert.deepEqual(dashboard(input(p)).data?.value, { ...empty, withheld: 1 });
  p.store((s) =>
    s.db
      .prepare("UPDATE records SET corrected=? WHERE id=?")
      .run(s.now, p.source),
  );
  assert.deepEqual(dashboard(input(p)).data?.value, empty);
});

test("switching saved sources cannot reuse a stamp and forgetting clears the lesson", (t) => {
  const p = candidateFixture(t);
  p.submit();
  const request = input(p);
  const source = join(p.root, "other");
  configure(source, p.repo, false);
  const first = dashboard(request).data!;
  assert.equal(dashboard({ ...request, source }).state, "unsupported");
  assert.equal(
    dashboard({ ...request, source, stamp: first.stamp }).state,
    "checkout-changed",
  );
  p.store((s) => forget(s, p.scope, p.source));
  assert.deepEqual(dashboard(request).data?.value, empty);
});

test("agent names are allowlisted and invalid revisions yield unknown freshness", (t) => {
  const p = candidateFixture(t);
  p.submit();
  const first = () =>
    (
      dashboard(input(p)).data!.value as {
        items: { agent: string; sameRevision: boolean | null }[];
      }
    ).items[0];
  const expected = first();
  for (const agent of [
    "codex",
    "codex-desktop",
    "claude",
    "cursor",
    "grok",
    "grok-build",
    "unexpected",
  ]) {
    p.store(({ db }) => db.prepare("UPDATE sessions SET agent=?").run(agent));
    assert.deepEqual(first(), {
      ...expected,
      agent: agent === "unexpected" ? "unknown" : agent,
    });
  }
  p.store(({ db }) =>
    db.exec(
      "CREATE TEMP TABLE held AS SELECT * FROM lesson_candidates; UPDATE records SET revision=NULL; INSERT INTO lesson_candidates SELECT * FROM held",
    ),
  );
  assert.deepEqual(first(), {
    ...expected,
    agent: "unknown",
    sameRevision: null,
  });
});

test("malformed or unsafe prose contributes only to the withheld count", (t) => {
  const p = candidateFixture(t);
  assert.equal(p.submit(), "candidate");
  addCandidates(p, 1);
  const original = p.store(
    ({ db }) =>
      db.prepare("SELECT content FROM records WHERE id=?").get(p.source)!
        .content,
  ) as string;
  const initial = dashboard(input(p)).data!.value as { items: unknown[] };
  assert.equal(initial.items.length, 2);
  const replace = (content: string) =>
    p.store(({ db }) => {
      db.prepare(
        "CREATE TEMP TABLE held AS SELECT * FROM lesson_candidates WHERE source=?",
      ).run(p.source);
      db.prepare("UPDATE records SET content=? WHERE id=?").run(
        content,
        p.source,
      );
      db.exec("INSERT INTO lesson_candidates SELECT * FROM held");
    });
  const note = JSON.parse(original);
  for (const field of ["failed", "decision", "verification"]) {
    for (const text of [
      "file/path",
      "password: sample",
      "Resetting a password failed",
      "API token expired",
      "multiple\nlines",
      "Read \ud800 pages",
      "x".repeat(241),
    ]) {
      replace(JSON.stringify({ ...note, [field]: text }));
      assert.deepEqual(dashboard(input(p)).data?.value, {
        learning: true,
        withheld: 1,
        items: [initial.items[0]],
      });
    }
    for (const value of [[], {}, null, 2, undefined]) {
      replace(JSON.stringify({ ...note, [field]: value }));
      assert.deepEqual(
        dashboard(input(p)).data?.value,
        { ...empty, withheld: 1, items: [initial.items[0]] },
        `${field}: ${JSON.stringify(value)}`,
      );
    }
  }
  for (const content of ["{", "null", "[]", "2", '"text"']) {
    replace(content);
    assert.deepEqual(dashboard(input(p)).data?.value, {
      ...empty,
      withheld: 1,
      items: [initial.items[0]],
    });
  }
  replace(original);
  assert.deepEqual(dashboard(input(p)).data?.value, initial);
  p.store(({ db }) =>
    db.prepare("DELETE FROM lesson_candidates WHERE source<>?").run(p.source),
  );
  replace(JSON.stringify({ ...note, failed: "unsafe/path" }));
  assert.deepEqual(dashboard(input(p)).data?.value, { ...empty, withheld: 1 });
});

test("the lesson view refuses a count above 200 instead of truncating it", (t) => {
  const p = candidateFixture(t);
  assert.equal(p.submit(), "candidate");
  addCandidates(p, 199);
  const view = dashboard(input(p)).data!.value as {
    learning: boolean;
    items: unknown[];
  };
  assert.equal(view.learning, true);
  assert.equal(view.items.length, 200);
  addCandidates(p, 1);
  assert.deepEqual(dashboard(input(p)), { ok: false, state: "unavailable" });
});

test("an unexpired report must be created within an hour of its checkpoint", (t) => {
  const p = candidateFixture(t);
  assert.equal(p.submit(), "candidate");
  addCandidates(p, 1);
  const checkpoint = p.store(
    ({ db }) =>
      db.prepare("SELECT created FROM records WHERE id=?").get(p.source)!
        .created,
  ) as number;
  const setCreated = (created: number) =>
    p.store(({ db }) =>
      db
        .prepare("UPDATE lesson_candidates SET created=? WHERE source=?")
        .run(created, p.source),
    );
  const clock = Date.now();
  setCreated(clock + 1);
  assert.deepEqual(dashboard(input(p), clock), {
    ok: false,
    state: "unavailable",
  });
  setCreated(clock);
  assert.equal(
    (dashboard(input(p), clock).data!.value as { items: unknown[] }).items
      .length,
    2,
  );
  setCreated(checkpoint);
  const snapshot = dashboard(input(p)).data!.value as { items: unknown[] };
  assert.equal(snapshot.items.length, 2);
  setCreated(checkpoint - 1);
  assert.deepEqual(dashboard(input(p)), { ok: false, state: "unavailable" });
  const expired = dashboard(input(p), checkpoint - 1 + 30 * 86400000).data!
    .value as { items: unknown[] };
  assert.equal(expired.items.length, 1);
  const later = checkpoint + 3600001;
  setCreated(later - 1);
  assert.equal(
    (dashboard(input(p), later).data!.value as { items: unknown[] }).items
      .length,
    2,
  );
  setCreated(later);
  assert.deepEqual(dashboard(input(p), later), {
    ok: false,
    state: "unavailable",
  });
});
