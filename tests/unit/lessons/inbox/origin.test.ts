import test, { type TestContext } from "node:test";
import assert from "node:assert/strict";
import type { PanelItem } from "../../../../server/agents/lesson-panel.ts";
import { reviewOnMac } from "../../../../server/agents/mac-review.ts";
import { inboxCard, savedId } from "../../../../server/lessons/inbox/card.ts";
import { decideLesson } from "../../../../server/lessons/inbox/decide.ts";
import { reviewTargets } from "../../../../server/lessons/inbox/review.ts";
import { insertPrivateLesson } from "../../../../server/lessons/inbox/save.ts";
import { setLearning } from "../../../../server/projects/learning.ts";
import { access, type Store } from "../../../../server/store/access.ts";
import { hasOrigin } from "../../../../server/store/origin.ts";
import { initializeInbox } from "../../../../server/store/inbox.ts";
import { read } from "../../../../server/store/read.ts";
import { inboxFixture } from "./fixture.ts";

const month = 30 * 86400000;

function setup(t: TestContext) {
  const { home, origin, raw } = inboxFixture(t);
  const { project, revision } = origin;
  const { key, card } = inboxCard(origin, raw)!;
  const now = Date.now();
  const write = <T>(fn: (s: Store) => T, time = now) =>
    access(home, project, fn, false, time);
  const inspect = <T>(fn: (s: Store) => T) => read(home, project, fn, now);
  write(({ db }) => initializeInbox(db));
  const page = (s: Store) => reviewTargets(s, origin, revision, "saved", 0)!;
  const report = (s: Store) =>
    insertPrivateLesson(s, origin, key, card, "reported");
  const forget = (s: Store, ref: string) =>
    decideLesson(s, origin, revision, "saved", 0, ref, { action: "forget" });
  return {
    home,
    origin,
    raw,
    key,
    card,
    write,
    inspect,
    report,
    now,
    page,
    forget,
  };
}

test("only the opened local lesson shows the stable report receipt, independently of verification", async (t) => {
  const { write, inspect, report, page, home, origin } = setup(t);
  const token = write(report);
  const target = inspect(page).targets[0];
  assert.match(target.receipt ?? "", /^[0-9a-f]{64}$/);
  const request = {
    action: "list",
    kind: "saved",
    checkout: origin.root,
    source: home,
    page: 0,
  };
  const { data } = await reviewOnMac(request);
  assert.ok(data);
  assert.ok(!JSON.stringify(data).includes(target.receipt!));
  const { binding, checkoutId, revisionId } = data;
  const open = {
    ...request,
    action: "open",
    ref: target.item.ref,
    binding,
    checkoutId,
    revisionId,
  };
  for (let i = 0; i < 2; i++) {
    let panel: PanelItem | undefined;
    const result = await reviewOnMac(open, (item) => {
      panel = item;
      return { action: "cancel" };
    });
    assert.deepEqual(result, { state: "cancelled" });
    assert.ok(panel);
    assert.equal(panel.reportReceipt, target.receipt);
    assert.equal(panel.measurement, "unassociated");
    assert.equal(panel.hintOptIn, undefined);
    assert.ok(!JSON.stringify(panel).includes(token));
  }
});

test("a missing or altered receipt cannot promote a report to a reviewed save", (t) => {
  const { write, inspect, report, page, forget } = setup(t);
  write(report);
  const [target] = inspect(page).targets;
  for (const sql of [
    "UPDATE lesson_origin SET receipt=lower(hex(zeroblob(32)))",
    "UPDATE lesson_origin SET id=lower(hex(zeroblob(32)))",
    "DELETE FROM lesson_origin",
  ]) {
    write((s) => {
      s.db.exec("SAVEPOINT damage");
      s.db.exec(sql);
      assert.equal(page(s).withheld, 1);
      assert.equal(page(s).targets.length, 0);
      assert.equal(forget(s, target.item.ref), "stale");
      s.db.exec("ROLLBACK TO damage; RELEASE damage");
    });
    assert.deepEqual(inspect(page).targets, [target]);
  }
});

test("Forget rolls back on interruption, then blocks only matching reports until withdrawal", (t) => {
  const { write, inspect, report, page, forget, now, origin, key, card } =
    setup(t);
  write(report);
  const target = inspect(page).targets[0];
  assert.throws(
    () =>
      write((s) => {
        assert.equal(forget(s, target.item.ref), "done");
        assert.equal(page(s).targets.length, 0);
        throw Error("Interrupted");
      }),
    /Interrupted/,
  );
  assert.deepEqual(inspect(page).targets, [target]);
  write((s) => assert.equal(forget(s, target.item.ref), "done"));
  const count = (s: Store) =>
    s.db.prepare("SELECT count(*) AS n FROM lesson_suppression").get()!.n;
  inspect((s) => {
    assert.equal(s.db.prepare("SELECT 1 FROM lesson_saved").get(), undefined);
    assert.equal(s.db.prepare("SELECT 1 FROM lesson_origin").get(), undefined);
    assert.deepEqual(
      { ...s.db.prepare("SELECT * FROM lesson_suppression").get() },
      { id: savedId(origin, key), forgotten: now },
    );
  });
  assert.throws(() => write(report, now + month - 1), /Report unavailable/);
  write(
    (s) => {
      insertPrivateLesson(s, origin, key, card);
      const [reviewed] = page(s).targets;
      assert.equal(reviewed.receipt, undefined);
      assert.equal(forget(s, reviewed.item.ref), "done");
      assert.equal(count(s), 1);
      setLearning(s, origin.project, false);
      assert.equal(count(s), 0);
    },
    now + month - 1,
  );
});

test("admission leaves room to forget every live report without evicting a marker", (t) => {
  const { write, report, page, forget, origin, raw, now } = setup(t);
  write(report);
  const other = inboxCard(origin, {
    ...raw,
    fix: "Read all pages before counting",
  })!;
  const add = (s: Store) =>
    insertPrivateLesson(s, origin, other.key, other.card, "reported");
  write((s) => {
    const marker = s.db.prepare(
      "INSERT INTO lesson_suppression(id,forgotten) VALUES(?,?)",
    );
    for (let n = 1; n < 400; n++)
      marker.run(n.toString(16).padStart(64, "0"), now);
    assert.throws(() => add(s), /Report unavailable/);
    assert.equal(forget(s, page(s).targets[0].item.ref), "done");
    assert.equal(
      s.db.prepare("SELECT count(*) AS n FROM lesson_suppression").get()?.n,
      400,
    );
  });
  assert.throws(() => write(add, now + month - 1), /Report unavailable/);
  write(add, now + month);
});

test("a report must identify its own wording before installing metadata", (t) => {
  const { write, origin, card, page, key } = setup(t);
  write((s) => {
    assert.throws(
      () =>
        insertPrivateLesson(
          s,
          origin,
          key,
          { ...card, fix: "Read the second page" },
          "reported",
        ),
      /Report unavailable/,
    );
    assert.equal(
      s.db
        .prepare("SELECT 1 FROM sqlite_schema WHERE name='lesson_origin'")
        .get(),
      undefined,
    );
    assert.deepEqual(page(s).targets, []);
  });
});

test("catching a duplicate report leaves a reviewed store readable by older engines", (t) => {
  const { write, inspect, origin, key, card, report, page } = setup(t);
  const token = write((s) => insertPrivateLesson(s, origin, key, card));
  const refused = write((s) => {
    try {
      report(s);
    } catch (error) {
      return error;
    }
  });
  inspect((s) => {
    assert.equal(hasOrigin(s.db), false);
    assert.equal(page(s).targets[0].token, token);
    assert.ok(refused instanceof Error);
    assert.equal(refused.message, "Report unavailable");
  });
});
