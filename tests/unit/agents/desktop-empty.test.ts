import assert from "node:assert/strict";
import { test } from "node:test";
import { desktopReview } from "../../../server/agents/desktop-review.ts";
import { queueExists } from "../../../server/store/desktop-queue.ts";
import { staging, yes } from "../lessons/desktop/fixture.ts";

test("a missing queue differs from an empty approved inbox and reading it never opts in", async (t) => {
  const { directory, clock, decide, sender } = staging(t);
  const list = () =>
    desktopReview(
      { action: "unassignedList", page: 0 },
      {
        installation: () => directory,
        present: () => assert.fail("Unexpected editor"),
        live: yes,
        accept: yes,
      },
      clock,
    );
  const empty = {
    state: "list",
    items: [],
    withheld: 0,
    more: false,
    capacity: "available",
  };
  assert.equal(queueExists(directory), false);
  assert.deepEqual(await list(), { ...empty, setup: "not-configured" });
  assert.equal(queueExists(directory), false);
  const before = sender();
  const { stamp } = decide("enable").entries[0];
  before();
  assert.deepEqual(await list(), empty);
  sender()();
  const page = await list();
  assert.ok("items" in page && page.items?.length === 1);
  decide("revoke", {}, stamp);
  assert.deepEqual(await list(), { ...empty, setup: "no-approvals" });
});
