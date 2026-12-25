import assert from "node:assert/strict";
import { readFileSync, renameSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { test } from "node:test";
import { reviewOnMac } from "../../../../server/agents/mac-review.ts";
import { connectDesktop } from "../../../../server/lessons/desktop/admit.ts";
import { connectWriter } from "../../../../server/lessons/inbox/delivery.ts";
import { readShare } from "../../../../server/lessons/sharing/read.ts";
import {
  approveShare,
  revokeShare,
} from "../../../../server/lessons/sharing/review.ts";
import { manageDesktop } from "../../../../server/projects/desktop-enrollment.ts";
import {
  clearGrants,
  permission,
  setPermission,
} from "../../../../server/projects/grants.ts";
import { manageWriters } from "../../../../server/projects/proposal-enrollment.ts";
import {
  assign,
  chat,
  connection,
  reserve,
  retire,
} from "../../../../server/sessions/connection.ts";
import { access } from "../../../../server/store/access.ts";
import { withQueue } from "../../../../server/store/desktop-queue.ts";
import { yes } from "../../lessons/desktop/fixture.ts";
import { signal } from "../../lessons/proof.ts";
import { empty } from "../../lessons/sharing/fixture.ts";
import { seed } from "./fixture.ts";
import { capture, restore, type Source } from "./generation.ts";

type Inbox = Awaited<ReturnType<typeof seed>>["inbox"];
const bytes = (files: readonly Source[]) =>
  files.map(({ file }) => readFileSync(file));

async function reconcile(inbox: Inbox, directory: string, home: string) {
  const { builds, repo, pending, fix } = inbox;
  const checkout = repo.root;
  const request = { checkout, home, builds };
  const status = () =>
    manageWriters(directory, { ...request, action: "status", agents: [] }, yes);
  const change = (action: "reconcile" | "apply" | "revoke") =>
    manageWriters(
      directory,
      { ...request, action, agents: ["claude"], expected: status().token },
      yes,
    );
  const connect = () =>
    connectWriter(directory, checkout, "claude", builds.claude);
  const listing = { checkout, source: home, page: 0, action: "list" };
  async function list(kind: string) {
    const { data } = await reviewOnMac({ ...listing, kind });
    assert.ok(data);
    return data;
  }
  const saved = async () =>
    (await list("saved")).value.items.map((row) => row.fix).sort();
  const incomplete = status();
  assert.equal(incomplete.state, "enrollment-incomplete");
  assert.deepEqual(incomplete.active, []);
  assert.deepEqual(incomplete.affected, ["claude"]);
  assert.throws(connect, /Writer unavailable/);
  assert.deepEqual(await saved(), [fix]);
  assert.deepEqual(
    (await list("pending")).value.items.map((row) => row.problem),
    [pending.problem],
  );

  // Removing orphaned writers consumes their pending copies. It cannot
  // turn them into reviewed saves or authorize new deliveries.
  assert.deepEqual(change("reconcile").active, []);
  assert.deepEqual((await list("pending")).value.items, []);
  assert.deepEqual(await saved(), [fix]);
  assert.throws(connect, /Writer unavailable/);
  assert.deepEqual(change("apply").active, ["claude"]);
  const stale = connect();
  assert.deepEqual(change("revoke").active, []);
  assert.deepEqual(change("apply").active, ["claude"]);
  const next = { ...pending, problem: "Missed rows in the final batch" };
  assert.throws(() => stale(next, yes, yes), /Approval changed/);
  assert.deepEqual((await list("pending")).value.items, []);
  connect()(next, yes, yes);
  const { binding, checkoutId, revisionId, value } = await list("pending");
  assert.equal(value.items.length, 1);
  assert.equal(value.items[0].problem, next.problem);
  const edit = "Verify the final marker before ending the import";
  const decision = await reviewOnMac(
    {
      ...listing,
      kind: "pending",
      action: "open",
      binding,
      checkoutId,
      revisionId,
      ref: value.items[0].ref,
    },
    () => ({ ...inbox.save, problem: next.problem, fix: edit }),
  );
  assert.equal(decision.state, "saved");
  assert.deepEqual(change("revoke").active, []);
  assert.throws(connect, /Writer unavailable/);
  assert.deepEqual(await saved(), [fix, edit].sort());
}

function desktop(inbox: Inbox, directory: string, home: string) {
  const { repo, subject, card } = inbox;
  const checkout = repo.root;
  const build = subject.build;
  const request = { checkout, home, build };
  const status = () =>
    manageDesktop(directory, { ...request, action: "status" }, yes);
  const change = (action: "enable" | "revoke", stamp?: string) =>
    manageDesktop(
      directory,
      { ...request, action, stamp, expected: status().token },
      yes,
    );
  const drafts = () =>
    withQueue(directory, { readOnly: true }, ({ db }) =>
      db
        .prepare("SELECT problem FROM desktop_drafts")
        .all()
        .map((row) => row.problem),
    );
  assert.equal(status().state, "off");
  const before = change("enable").entries[0].stamp;
  const stale = connectDesktop(directory, build);
  assert.deepEqual(change("revoke", before).entries, []);
  const after = change("enable").entries[0].stamp;
  assert.notEqual(after, before);
  stale(checkout, card, yes, yes, performance.now() + 2500);
  assert.deepEqual(drafts(), []);
  const current = connectDesktop(directory, build);
  current(checkout, card, yes, yes, performance.now() + 2500);
  assert.deepEqual(drafts(), [card.problem]);
  assert.equal(change("revoke", after).state, "off");
  assert.deepEqual(drafts(), []);
}

test("restored writer approvals stay inert until independent reapproval and stale senders stay denied", async (t) => {
  const { root, sources, inbox, proof } = await seed(t);
  const originals = bytes(sources);
  const generation = await capture(sources, join(root, "pristine"));
  const pristine = bytes(generation.files);
  const copies = await restore(generation, join(root, "working"));
  const before = bytes(copies);
  const [project, from, to, , roster, queue] = copies;
  const directory = dirname(roster.file);
  assert.throws(
    () =>
      connectWriter(directory, inbox.repo.root, "claude", inbox.builds.claude),
    /Roster unavailable/,
  );
  assert.throws(
    () => connectDesktop(directory, inbox.subject.build),
    /Desktop drafts unavailable/,
  );
  assert.deepEqual(bytes(copies), before);

  // Retain copied approvals and drafts as evidence. Never rewrite their seals.
  const heldRoster = join(root, "held-roster");
  const heldQueue = join(root, "held-queue");
  renameSync(roster.file, heldRoster);
  renameSync(dirname(queue.file), heldQueue);
  const home = dirname(project.file);
  await reconcile(inbox, directory, home);
  desktop(inbox, directory, home);
  const proposal = {
    ...proof.p,
    from: { ...proof.p.from, home: dirname(from.file) },
    to: { ...proof.p.to, home: dirname(to.file) },
  };
  assert.deepEqual(proof.read(), empty);
  assert.equal(
    revokeShare(proposal.from, proposal.source, proposal.to.project),
    true,
  );

  const { task } = proof.b.bound;
  const recipient = proposal.to;
  const owner = connection(
    chat(proof.b.repo, "claude", "recovery-reader", "fixture"),
  );
  const grant = access(recipient.home, recipient.project, (s) => {
    clearGrants(s);
    setPermission(s, owner, true);
    const stamp = permission(s, owner);
    assert.ok(stamp);
    assert.notEqual(stamp, proof.b.bound.grant);
    reserve(s, owner);
    assign(s, owner, task);
    return stamp;
  });
  const binding = { ...proof.b.bound, owner, grant };
  try {
    assert.deepEqual(readShare(proposal, binding, signal), empty);
    assert.equal(approveShare(proposal, yes), true);
    assert.deepEqual(readShare(proposal, binding, signal), proof.expected);
  } finally {
    access(recipient.home, recipient.project, (s) => retire(s, owner, task));
  }
  assert.deepEqual(readFileSync(heldRoster), before[4]);
  assert.deepEqual(
    readFileSync(join(heldQueue, basename(queue.file))),
    before[5],
  );
  assert.deepEqual(bytes(generation.files), pristine);
  assert.deepEqual(bytes(sources), originals);
});
