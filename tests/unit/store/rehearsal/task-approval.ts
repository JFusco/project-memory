import assert from "node:assert/strict";
import {
  clearGrants,
  permission,
  setPermission,
} from "../../../../server/projects/grants.ts";
import type { Identity } from "../../../../server/projects/identity.ts";
import {
  chat,
  connection,
  reserve,
  retire,
} from "../../../../server/sessions/connection.ts";
import { conversation } from "../../../../server/sessions/conversation.ts";
import { authorize } from "../../../../server/sessions/offer.ts";
import { access } from "../../../../server/store/access.ts";
import { read } from "../../../../server/store/read.ts";

// The copied grant is scoped to the checkout, not the database inode.
// Withdraw it inside isolation before any session can consume the copy.
export function verifyTaskApproval(
  home: string,
  repo: Identity,
  historical: unknown,
) {
  const reader = connection(chat(repo, "codex", "recovery-chat", "fixture"));
  const stamp = read(home, repo.project, (s) => permission(s, reader));
  assert.ok(stamp);
  assert.equal(stamp, historical);
  access(home, repo.project, clearGrants);
  const taskState = () =>
    read(home, repo.project, ({ db }) => ({
      selections: db.prepare("SELECT * FROM handoff_selection").all(),
      records: db.prepare("SELECT * FROM records ORDER BY rowid").all(),
      drafts: db.prepare("SELECT * FROM handoff_drafts ORDER BY rowid").all(),
    }));
  const before = taskState();
  access(home, repo.project, (s) => {
    reserve(s, reader);
    try {
      assert.throws(() => authorize(s, reader, stamp), {
        message: "Permission unavailable",
      });
    } finally {
      retire(s, reader);
    }
  });
  assert.deepEqual(taskState(), before);

  const writer = connection(chat(repo, "codex", "reapproved-chat", "fixture"));
  const fresh = access(home, repo.project, (s) => {
    setPermission(s, writer, true);
    reserve(s, writer);
    assert.throws(() => authorize(s, writer, stamp), /Permission unavailable/);
    return permission(s, writer);
  });
  assert.ok(fresh);
  assert.notEqual(fresh, stamp);
  const session = conversation(home, writer, fresh, () => {});
  try {
    const list = session.call("list_tasks", {}) as {
      choices: { choice: string }[];
    };
    assert.equal(list.choices.length, 1);
    const choice = session.call("choose_task", {
      choice: list.choices[0].choice,
    }) as { receipt: string };
    const result = session.call("autosave", {
      receipt: choice.receipt,
      next: "Check weekly totals",
    }) as { saved: boolean; reviewRequired: boolean };
    assert.equal(result.saved, false);
    assert.equal(result.reviewRequired, true);
  } finally {
    session.call("close_memory", {});
  }
  const after = taskState();
  assert.deepEqual(after.selections, before.selections);
  assert.deepEqual(after.records, before.records);
  assert.equal(after.drafts.length, before.drafts.length + 1);
}
