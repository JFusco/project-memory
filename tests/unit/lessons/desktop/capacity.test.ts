import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  enroll,
  sources,
} from "../../../../server/projects/desktop-sources.ts";
import {
  type Queue,
  withQueue,
} from "../../../../server/store/desktop-queue.ts";
import { staging } from "./fixture.ts";

// Unreadable versions and future rows still occupy slots.
function fill(
  q: Queue,
  stamp: string,
  at: number,
  start: number,
  end: number,
  marker = false,
) {
  const draft = q.db.prepare(
    `INSERT INTO desktop_drafts VALUES(?,?,?,?,'draft','invalid',99,'a','b','c','d','e')`,
  );
  const saved = q.db
    .prepare(`INSERT INTO desktop_drafts(ref,stamp,created,fingerprint,state)
    VALUES(?,?,?,?,'saved')`);
  for (let i = start; i < end; i++)
    (marker ? saved : draft).run(randomUUID(), stamp, at, String(i));
}
function dismiss(q: Queue) {
  q.db
    .exec(`UPDATE desktop_drafts SET state='dismissed',revision=NULL,version=NULL,
    operation=NULL,symptom=NULL,problem=NULL,fix=NULL,"check"=NULL
    WHERE rowid=(SELECT min(rowid) FROM desktop_drafts WHERE state='draft')`);
}

test("200 pending and 400 combined have different recovery rules", (t) => {
  const { directory, decide, preview, inspect, sender, time, card } =
    staging(t);
  const { stamp } = decide("enable").entries[0];
  const send = sender();
  withQueue(directory, {}, (q) => fill(q, stamp, time.now + 1, 0, 199));
  assert.equal(preview().capacity, "available");
  send();
  assert.equal(preview().capacity, "pending");
  const second = { ...card, problem: "First batch missing from the result" };
  send(second);
  assert.equal(inspect().rows.length, 200);
  withQueue(directory, {}, dismiss);
  send(second);
  assert.equal(inspect().rows.length, 201);
  withQueue(directory, {}, (q) => {
    dismiss(q);
    fill(q, stamp, time.now, 201, 399, true);
  });
  assert.equal(preview().capacity, "available");
  send({ ...card, fix: "Keep remaining records until the next request" });
  assert.equal(preview().capacity, "combined");
  withQueue(directory, {}, dismiss);
  assert.equal(preview().capacity, "combined");
  send({ ...card, problem: "Some remaining results never arrived" });
  assert.equal(inspect().rows.length, 400);
  assert.equal(inspect().rate.length, 3);
});

test("the 4000 item installation cap includes other approvals and clears on retirement", (t) => {
  const { directory, decide, preview, inspect, sender, time, card } =
    staging(t);
  decide("enable");
  const other = withQueue(directory, {}, (q) => {
    const [current] = sources(q).grants;
    for (let i = 0; i < 10; i++) {
      enroll(
        q,
        { ...current, root: current.root + "-peer" + i },
        current.build,
      );
    }
    const peers = sources(q).grants.filter((g) => g.stamp !== current.stamp);
    peers.forEach((e, i) =>
      fill(q, e.stamp, time.now, 0, i === 0 ? 399 : 400, true),
    );
    return peers[0];
  });
  assert.equal(preview().capacity, "available");
  const send = sender();
  send();
  assert.equal(preview().capacity, "installation");
  const second = { ...card, fix: "Fetch the final records in another request" };
  send(second);
  assert.equal(inspect().rows.length, 4000);
  decide("revoke", {}, other.stamp);
  assert.equal(preview().capacity, "available");
  send(second);
  assert.equal(inspect().rows.length, 3602);
});
