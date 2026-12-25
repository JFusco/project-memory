import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { inboxCard, savedId } from "../../../../server/lessons/inbox/card.ts";
import { decideLesson } from "../../../../server/lessons/inbox/decide.ts";
import { reviewTargets } from "../../../../server/lessons/inbox/review.ts";
import { insertPrivateLesson } from "../../../../server/lessons/inbox/save.ts";
import { access, type Store } from "../../../../server/store/access.ts";
import { hasOrigin } from "../../../../server/store/origin.ts";
import { read } from "../../../../server/store/read.ts";
import { seed } from "./fixture.ts";
import { capture, restore } from "./generation.ts";

test("a restored report keeps its receipt while only the forgotten report's marker expires", async (t) => {
  const { root, sources, inbox } = await seed(t);
  const { origin, raw } = inbox;
  const { home, project, revision } = origin;
  const now = Math.max(Date.now(), inbox.clock());
  const end = now + 30 * 86400000;
  const kept = inboxCard(origin, {
    ...raw,
    problem: "Skipped the last batch of invoices",
  })!;
  const forgotten = inboxCard(origin, {
    ...raw,
    problem: "Stopped after the first batch of payments",
  })!;
  function saved(s: Store, folder: string) {
    const view = reviewTargets(
      s,
      { ...origin, home: folder },
      revision,
      "saved",
      0,
    )!;
    assert.equal(view.withheld, 0);
    return view.targets;
  }
  const { reviewed, reported, removed } = access(
    home,
    project,
    (s) => {
      assert.equal(hasOrigin(s.db), false);
      const [reviewed] = saved(s, home);
      assert.equal(reviewed.item.fix, inbox.fix);
      assert.equal(reviewed.receipt, undefined);
      const keep = insertPrivateLesson(
        s,
        origin,
        kept.key,
        kept.card,
        "reported",
      );
      assert.equal(hasOrigin(s.db), true);
      const drop = insertPrivateLesson(
        s,
        origin,
        forgotten.key,
        forgotten.card,
        "reported",
      );
      const rows = saved(s, home);
      const reported = rows.find((row) => row.token === keep)!;
      const removed = rows.find((row) => row.token === drop)!;
      assert.match(reported.receipt ?? "", /^[a-f0-9]{64}$/);
      assert.match(removed.receipt ?? "", /^[a-f0-9]{64}$/);
      assert.notEqual(reported.receipt, removed.receipt);
      assert.equal(
        decideLesson(s, origin, revision, "saved", 0, removed.item.ref, {
          action: "forget",
        }),
        "done",
      );
      return { reviewed, reported, removed };
    },
    false,
    now,
  );

  function check(s: Store, folder: string, expired: boolean) {
    const rows = saved(s, folder);
    assert.equal(rows.length, 2);
    for (const expected of [reviewed, reported]) {
      const row = rows.find((r) => r.token === expected.token)!;
      assert.equal(row.receipt, expected.receipt);
      assert.equal(row.item.problem, expected.item.problem);
      assert.equal(row.item.fix, expected.item.fix);
    }
    assert.deepEqual(
      s.db
        .prepare("SELECT token,id,receipt FROM lesson_origin")
        .all()
        .map((row) => ({ ...row })),
      [
        {
          token: reported.token,
          id: savedId(origin, kept.key),
          receipt: reported.receipt,
        },
      ],
    );
    assert.deepEqual(
      s.db
        .prepare("SELECT * FROM lesson_suppression")
        .all()
        .map((row) => ({ ...row })),
      expired ? [] : [{ id: savedId(origin, forgotten.key), forgotten: now }],
    );
  }

  read(home, project, (s) => check(s, home, false), now);
  const generation = await capture(sources, join(root, "pristine"));
  const working = await restore(generation, join(root, "working"));
  const folder = dirname(
    working.find((file) => file.project === project)!.file,
  );
  read(folder, project, (s) => check(s, folder, false), now);
  const copy = { ...origin, home: folder };
  const repeat = (s: Store) =>
    insertPrivateLesson(s, copy, forgotten.key, forgotten.card, "reported");
  access(
    folder,
    project,
    (s) => {
      check(s, folder, false);
      assert.throws(() => repeat(s), /Report unavailable/);
    },
    false,
    end - 1,
  );
  access(
    folder,
    project,
    (s) => {
      check(s, folder, true);
      const fresh = repeat(s);
      const replacement = saved(s, folder).find((row) => row.token === fresh)!;
      assert.match(replacement.receipt ?? "", /^[a-f0-9]{64}$/);
      assert.notEqual(replacement.token, removed.token);
      assert.notEqual(replacement.receipt, removed.receipt);
    },
    false,
    end,
  );
  const second = await restore(generation, join(root, "untouched"));
  const freshHome = dirname(
    second.find((file) => file.project === project)!.file,
  );
  read(freshHome, project, (s) => check(s, freshHome, false), now);
  read(home, project, (s) => check(s, home, false), now);
});
