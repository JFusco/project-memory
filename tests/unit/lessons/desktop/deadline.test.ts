import assert from "node:assert/strict";
import { test } from "node:test";
import { staging } from "./fixture.ts";

test("expiry after staging rolls back the draft and rate entry, then a fresh request succeeds", (t) => {
  const { decide, sender, inspect, repo, card } = staging(t);
  assert.equal(decide("enable").state, "enabled");
  const submit = sender();
  let now = 100;
  t.mock.method(performance, "now", () => now);
  let reserved = false;
  let finalChecks = 0;
  const live = () => {
    // Only the live checks inside the write follow the reservation.
    if (reserved && ++finalChecks === 2) now += 2500;
    return true;
  };
  submit(card, repo.root, live, () => (reserved = true));
  assert.equal(finalChecks, 2);
  assert.deepEqual(inspect().rows, []);
  assert.deepEqual(inspect().rate, []);

  submit();
  const { rows, rate } = inspect();
  assert.equal(rows.length, 1);
  assert.equal(rate.length, 1);
  assert.equal(rows[0].state, "draft");
  assert.equal(rows[0].problem, card.problem);
  submit();
  assert.deepEqual(inspect().rows, rows);
});
