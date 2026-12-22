import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { inboxFixture } from "./fixture.ts";
import { submitProposal } from "../../../../server/lessons/inbox/submit.ts";
import { previewInbox } from "../../../../server/lessons/inbox/preview.ts";
import { dismissProposal } from "../../../../server/lessons/inbox/dismiss.ts";
import { access } from "../../../../server/store/access.ts";
import { read } from "../../../../server/store/read.ts";
import { inboxCard } from "../../../../server/lessons/inbox/card.ts";

for (const [n, m] of [
  [200, 0],
  [2, 398],
]) {
  test(
    "preserve all drafts at " + n + " pending and " + m + " dismissals",
    (t) => {
      const { home, origin, raw, host } = inboxFixture(t);
      const { project, epoch, tree, root, stamp, revision } = origin;
      const now = Date.now();
      const submit = (fix: string) =>
        submitProposal(origin, { ...raw, fix }, host, () => now);
      const count = () =>
        read(home, project, ({ db }) => [
          db.prepare("SELECT COUNT(*) AS n FROM lesson_pending").get()?.n,
          db.prepare("SELECT COUNT(*) AS n FROM lesson_dismissals").get()?.n,
        ]);
      assert.equal(submit(raw.fix), "accepted");
      const token = previewInbox(origin)!.pending[0].token;
      access(home, project, ({ db }) => {
        const insert =
          db.prepare(`INSERT INTO lesson_pending(writer_stamp,duplicate_key,revision,created,token,
      version,operation,symptom,problem,fix,"check") VALUES(?,?,?,?,?,?,?,?,?,?,?)`);
        for (let i = 1; i < n; i++) {
          const record = inboxCard(origin, {
            ...raw,
            fix: "Follow the cursor " + i,
          })!;
          const { version, operation, symptom, problem, fix, check } =
            record.card;
          insert.run(
            stamp,
            record.key,
            revision,
            now,
            randomUUID(),
            version,
            operation,
            symptom,
            problem,
            fix,
            check,
          );
        }
        const marker = db.prepare(
          "INSERT INTO lesson_dismissals(epoch,tree,root,duplicate_key,dismissed,through_serial) VALUES(?,?,?,?,?,1)",
        );
        for (let i = 0; i < m; i++)
          marker.run(epoch, tree, root, i.toString(16).padStart(64, "0"), now);
      });
      const full = previewInbox(origin)!;
      assert.equal(full.full, true);
      assert.equal(full.pending.length, n);
      const extra = "Keep the last valid continuation marker";
      assert.equal(submit(raw.fix), "accepted");
      assert.equal(submit(extra), "full");
      assert.deepEqual(previewInbox(origin), full);
      assert.equal(
        dismissProposal(origin, token, () => now),
        true,
      );
      assert.equal(submit(raw.fix), "accepted");
      assert.deepEqual(count(), [n - 1, m + 1]);
      if (m) {
        assert.equal(submit(extra), "full");
        access(home, project, ({ db }) =>
          db
            .prepare("DELETE FROM lesson_dismissals WHERE duplicate_key=?")
            .run("0".repeat(64)),
        );
      }
      assert.equal(previewInbox(origin)?.full, false);
      assert.equal(submit(extra), "accepted");
      assert.equal(previewInbox(origin)?.full, true);
    },
  );
}
