import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { inboxFixture } from "./fixture.ts";
import { submitProposal } from "../../../../server/lessons/inbox/submit.ts";
import { previewInbox } from "../../../../server/lessons/inbox/preview.ts";
import { dismissProposal } from "../../../../server/lessons/inbox/dismiss.ts";
import { identity } from "../../../../server/projects/identity.ts";
import { setProposalWriter } from "../../../../server/projects/proposal-writers.ts";
import { access } from "../../../../server/store/access.ts";
import { read } from "../../../../server/store/read.ts";

test("dismiss all equivalent copies only in this checkout, including later retries by silent sources", (t) => {
  const { origin, host, raw, home, git, root } = inboxFixture(t);
  git(
    "-C",
    origin.root,
    "worktree",
    "add",
    "--detach",
    join(root, "linked"),
    "HEAD",
  );
  const other = {
    ...origin,
    ...identity(join(root, "linked")),
    stamp: randomUUID(),
  };
  const peer = { ...origin, agent: "codex", stamp: randomUUID() };
  const silent = { ...origin, agent: "cursor", stamp: randomUUID() };
  const now = Date.now();
  const submit = (source: typeof origin) =>
    submitProposal(
      source,
      raw,
      {
        current: () => source,
        initial: () => ({
          ...host.initial()!,
          writers: [origin, peer, silent, other],
        }),
      },
      () => now,
    );
  for (const source of [origin, peer, other])
    assert.equal(submit(source), "accepted");
  const state = () =>
    read(home, origin.project, ({ db }) => ({
      copies: db
        .prepare("SELECT writer_stamp FROM lesson_pending")
        .all()
        .map((r) => r.writer_stamp),
      markers: db
        .prepare("SELECT dismissed FROM lesson_dismissals")
        .all()
        .map((r) => r.dismissed),
    }));
  assert.equal(state().copies.length, 3);
  const local = previewInbox(origin)!;
  assert.equal(local.pending.length, 1);
  const token = local.pending[0].token;
  assert.equal(dismissProposal(other, token), false);
  assert.equal(
    dismissProposal({ ...origin, epoch: randomUUID() }, token),
    false,
  );
  assert.equal(
    dismissProposal(origin, token, () => now),
    true,
  );
  assert.equal(
    dismissProposal(origin, token, () => now + 10),
    false,
  );
  assert.equal(previewInbox(other)?.pending.length, 1);
  assert.equal(previewInbox(origin)?.pending.length, 0);
  for (const source of [origin, peer, silent])
    assert.equal(submit(source), "accepted");
  assert.deepEqual(state(), { copies: [other.stamp], markers: [now] });
  const rotate = (writer: typeof origin, enable: boolean) =>
    access(
      home,
      origin.project,
      (s) => setProposalWriter(s, writer, enable),
      false,
      now,
    );
  const fresh = { ...peer, stamp: rotate(peer, true)! };
  assert.equal(submit(peer), "unavailable");
  assert.equal(submit(fresh), "accepted");
  assert.equal(previewInbox(fresh)?.pending.length, 1);
  assert.equal(dismissProposal(origin, token), false);
  rotate(origin, false);
  assert.deepEqual(state().markers, [now]);
  rotate(silent, false);
  assert.deepEqual(state().markers, []);
  assert.equal(previewInbox(other)?.pending.length, 1);
  assert.equal(previewInbox(fresh)?.pending.length, 1);
});
