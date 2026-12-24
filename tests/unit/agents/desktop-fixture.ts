import type { TestContext } from "node:test";
import { staging, yes } from "../lessons/desktop/fixture.ts";
import { desktopReview } from "../../../server/agents/desktop-review.ts";
import type { DesktopPanel } from "../../../server/agents/desktop-panel.ts";
import assert from "node:assert/strict";

export async function proposed(t: TestContext) {
  const f = staging(t);
  const { directory, clock, card, repo, home } = f;
  const run = (
    raw: unknown,
    present: (item: DesktopPanel) => unknown = () => {
      throw Error("Unexpected editor");
    },
    accept = yes,
    live = yes,
  ) =>
    desktopReview(
      raw,
      { installation: () => directory, present, accept, live },
      clock,
    );
  async function list(page = 0) {
    const result = await run({ action: "unassignedList", page });
    assert.ok("items" in result && result.items, result.state);
    return result;
  }
  const selected = { checkout: repo.root, source: home };
  f.decide("enable");
  f.sender()();
  const page = await list();
  assert.equal(page.items.length, 1);
  const open = { action: "unassignedOpen", page: 0, ref: page.items[0].ref };
  const request = { ...open, ...selected };
  const save = { action: "save", ...card };
  return { ...f, run, list, open, selected, request, save };
}
