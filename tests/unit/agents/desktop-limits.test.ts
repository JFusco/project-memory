import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { withQueue } from "../../../server/store/desktop-queue.ts";
import { proposed } from "./desktop-fixture.ts";

for (const action of ["save", "dismiss"]) {
  test(
    action +
      " frees a pending slot but cannot erase combined history or extend the cutoff",
    async (t) => {
      const {
        clock,
        card,
        save,
        run,
        request,
        inspect,
        directory,
        list,
        sender,
        time,
      } = await proposed(t);
      const original = inspect().rows[0];
      const stamp = String(original.stamp);
      withQueue(directory, {}, (q) => {
        const invalid = q.db.prepare(
          `INSERT INTO desktop_drafts VALUES(?,?,?,?,'draft','bad',99,'a','b','c','d','e')`,
        );
        for (let i = 0; i < 199; i++)
          invalid.run(randomUUID(), stamp, clock() - 1, "invalid" + i);
      });
      assert.equal((await list()).capacity, "pending");
      time.now += 86400_000;
      const result = await run(request, () =>
        action === "save" ? save : { action: "dismiss" },
      );
      assert.equal(result.state, action === "save" ? "saved" : "dismissed");
      assert.equal((await list()).capacity, "available");
      const send = sender();
      send();
      assert.equal(inspect().rows.length, 200);
      send({
        ...card,
        problem: "Some pages were missed before the counter advanced",
      });
      assert.equal((await list()).capacity, "pending");
      withQueue(directory, {}, (q) => {
        const marker = q.db.prepare(
          `INSERT INTO desktop_drafts (ref,stamp,created,fingerprint,state) VALUES (?,?,?,?,'dismissed')`,
        );
        for (let i = 0; i < 199; i++)
          marker.run(randomUUID(), stamp, clock(), "retired" + i);
      });
      assert.equal((await list()).capacity, "combined");
      const ref = (await list()).items[0].ref;
      assert.equal(
        (await run({ ...request, ref }, () => ({ action: "dismiss" }))).state,
        "dismissed",
      );
      assert.equal((await list()).capacity, "combined");
      send({
        ...card,
        fix: "Pick up the cursor when the results indicate another page",
      });
      assert.equal(inspect().rows.length, 400);
      time.now = Number(original.created) + 30 * 86400_000;
      send();
      const later = inspect().rows.filter(
        (r) => r.fingerprint === original.fingerprint,
      );
      assert.equal(later.length, 1);
      assert.equal(later[0].state, "draft");
      assert.equal(later[0].created, time.now);
    },
  );
}
