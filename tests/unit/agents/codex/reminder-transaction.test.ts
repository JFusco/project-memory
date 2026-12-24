import test from "node:test";
import assert from "node:assert/strict";
import { observer } from "./reminder-fixture.ts";
import { access } from "../../../../server/store/access.ts";
import { claimReminder } from "../../../../server/sessions/claim-reminder.ts";
import { fixture } from "../../../fixture.ts";

test("a rejected reminder preserves activity, a rejected commit emits no context", async (t) => {
  const { edit, send, start, count } = observer(t);
  await start();
  assert.equal(
    await send({ ...edit, tool_use_id: "no-claim" }, "failed-claim"),
    undefined,
  );
  assert.equal(count(), 1);
  assert.equal(
    await send({ ...edit, tool_use_id: "no-commit" }, "failed-commit"),
    undefined,
  );
  assert.equal(count(), 1);
  assert.ok(await send({ ...edit, tool_use_id: "committed" }));
  assert.equal(count(), 2);
});

test("reminder keys expire with ordinary deliveries and never store turn text", (t) => {
  const { home, repo } = fixture(t);
  const now = Date.now();
  const claim = (time: number, session = "session", tree = repo.tree) =>
    access(
      home,
      repo.project,
      (s) => {
        const claimed = claimReminder(
          s,
          tree,
          "codex",
          session,
          "private-turn",
        );
        const rows = s.db.prepare("SELECT key FROM deliveries").all();
        for (const row of rows) assert.match(String(row.key), /^[0-9a-f]{64}$/);
        return claimed;
      },
      false,
      time,
    );
  const cutoff = now + 30 * 86400000;
  assert.equal(claim(now), true);
  assert.equal(claim(now, "other"), true);
  assert.equal(claim(now, "session", "other-tree"), true);
  assert.equal(claim(cutoff - 1), false);
  assert.equal(claim(cutoff), true);
});
