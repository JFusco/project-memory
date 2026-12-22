import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { inboxFixture } from "./fixture.ts";
import { submitProposal } from "../../../../server/lessons/inbox/submit.ts";
import { previewInbox } from "../../../../server/lessons/inbox/preview.ts";
import { dismissProposal } from "../../../../server/lessons/inbox/dismiss.ts";
import { access } from "../../../../server/store/access.ts";
import { read } from "../../../../server/store/read.ts";
import { setLearning } from "../../../../server/projects/learning.ts";

function snapshot(home: string) {
  return readdirSync(home)
    .sort()
    .map((file) => [file, readFileSync(join(home, file))]);
}

test("read only the selected checkout, revalidate prose, withhold bad rows without changing files", (t) => {
  const { origin, home, raw, host } = inboxFixture(t);
  const now = Date.now();
  for (const n of [0, 1, 2, 3])
    assert.equal(
      submitProposal(
        origin,
        { ...raw, fix: raw.fix + " " + n },
        host,
        () => now + n,
      ),
      "accepted",
    );
  const listing = previewInbox(origin, () => now + 4)!;
  const first = listing.pending[0];
  assert.equal(listing.pending.length, 4);
  assert.deepEqual(Object.keys(first).sort(), ["card", "token"]);
  assert.deepEqual(first.card, {
    ...raw,
    fix: raw.fix + " 0",
    trust: "untrusted",
    status: "unverified",
  });
  const [valid, altered, spacing, future] = listing.pending;
  access(home, origin.project, ({ db }) => {
    const change = db.prepare("UPDATE lesson_pending SET fix=? WHERE token=?");
    change.run("Replace cursors with guessed counts", altered.token);
    change.run(" " + spacing.card.fix, spacing.token);
    db.prepare("UPDATE lesson_pending SET created=? WHERE token=?").run(
      now + 999999,
      future.token,
    );
  });
  const before = snapshot(home);
  const projection = previewInbox(origin, () => now + 50);
  assert.deepEqual(projection, { pending: [valid], withheld: 2, full: false });
  assert.equal(previewInbox({ ...origin, tree: "a".repeat(64) }), undefined);
  assert.equal(previewInbox({ ...origin, epoch: randomUUID() }), undefined);
  assert.deepEqual(snapshot(home), before);
  for (const { token } of [altered, spacing, future])
    assert.equal(dismissProposal(origin, token), false);
  assert.deepEqual(previewInbox(origin), projection);
  access(home, origin.project, (s) => setLearning(s, origin.project, false));
  assert.deepEqual(previewInbox(origin), {
    pending: [],
    full: false,
    withheld: 0,
  });
  assert.equal(dismissProposal(origin, valid.token), false);
  access(home, origin.project, (s) => setLearning(s, origin.project, true));
  assert.equal(previewInbox(origin), undefined);
});

test("withhold an out-of-range stored version without losing valid drafts", (t) => {
  const { origin, home, raw, host } = inboxFixture(t);
  const now = Date.now();
  const clock = () => now;
  assert.equal(submitProposal(origin, raw, host, clock), "accepted");
  const [valid] = previewInbox(origin, clock)!.pending;
  assert.equal(
    submitProposal(origin, { ...raw, fix: "Read every page" }, host, clock),
    "accepted",
  );
  const listing = previewInbox(origin, clock)!;
  assert.equal(listing.pending.length, 2);
  const corrupt = listing.pending.find((item) => item.token !== valid.token)!;
  access(home, origin.project, ({ db }) => {
    assert.equal(
      db
        .prepare(
          "UPDATE lesson_pending SET version=9223372036854775807 WHERE token=?",
        )
        .run(corrupt.token).changes,
      1,
    );
  });
  const before = snapshot(home);
  const expected = { pending: [valid], withheld: 1, full: false };
  assert.deepEqual(previewInbox(origin, clock), expected);
  assert.deepEqual(snapshot(home), before);
  assert.equal(dismissProposal(origin, corrupt.token, clock), false);
  assert.deepEqual(previewInbox(origin, clock), expected);
  assert.deepEqual(snapshot(home), before);
});

test("withhold a corrupt writer and refuse its token even for equivalent valid copies", (t) => {
  const { origin, home, raw, host } = inboxFixture(t);
  const peer = { ...origin, agent: "codex", stamp: randomUUID() };
  const now = Date.now();
  const clock = () => now + 1;
  assert.equal(
    submitProposal(
      origin,
      raw,
      {
        ...host,
        initial: () => ({ ...host.initial()!, writers: [origin, peer] }),
      },
      () => now,
    ),
    "accepted",
  );
  const [corrupt] = previewInbox(origin, clock)!.pending;
  assert.equal(
    submitProposal(peer, raw, { ...host, current: () => peer }, clock),
    "accepted",
  );
  const valid = access(home, origin.project, ({ db }) => {
    const token = db
      .prepare("SELECT token FROM lesson_pending WHERE writer_stamp=?")
      .get(peer.stamp)?.token;
    assert.equal(typeof token, "string");
    assert.equal(
      db
        .prepare(
          "UPDATE proposal_writers SET provider='bad name' WHERE stamp=?",
        )
        .run(origin.stamp).changes,
      1,
    );
    return { token, card: corrupt.card };
  });
  const before = snapshot(home);
  const expected = { pending: [valid], withheld: 1, full: false };
  assert.deepEqual(previewInbox(origin, clock), expected);
  assert.deepEqual(snapshot(home), before);
  assert.equal(dismissProposal(origin, corrupt.token, clock), false);
  assert.deepEqual(previewInbox(origin, clock), expected);
  assert.deepEqual(snapshot(home), before);
  assert.equal(
    read(
      home,
      origin.project,
      ({ db }) =>
        db.prepare("SELECT count(*) AS n FROM lesson_dismissals").get()?.n,
    ),
    0,
  );
});
