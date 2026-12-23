import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { inboxFixture } from "./fixture.ts";
import { reviewPage } from "../../../../server/lessons/inbox/review.ts";
import { submitProposal } from "../../../../server/lessons/inbox/submit.ts";
import { read } from "../../../../server/store/read.ts";
import { validRecipient } from "../../../../server/projects/proposal-recipient.ts";
import { automaticRecipient } from "../../../../server/projects/recipient.ts";

for (const [agent, provider, label] of [
  ["cursor", "pm.shared.cursor-grok-build", "cursor-or-grok-build"],
  ["codex", "pm.shared.codex", "codex-cli-or-desktop"],
]) {
  test(label + " cannot submit in place of a proven client", (t) => {
    const { origin, raw, home } = inboxFixture(t);
    const { project, epoch, revision } = origin;
    const shared = { ...origin, agent, provider };
    const local = {
      ...shared,
      stamp: randomUUID(),
      provider: "pm.local." + agent,
    };
    const writers = [local];
    const initial = () => ({ home, project, epoch, writers });
    const page = () =>
      read(home, project, (s) => reviewPage(s, origin, revision, "pending", 0));
    assert.equal(
      submitProposal(shared, raw, { current: () => shared, initial }),
      "unavailable",
    );
    assert.deepEqual(
      page().items.map((i) => i.agents),
      [],
    );
    assert.equal(
      submitProposal(local, raw, { current: () => local, initial }),
      "accepted",
    );
    assert.deepEqual(
      page().items.map((i) => i.agents),
      [[agent]],
    );
    assert.equal(automaticRecipient(label), false);
    for (const wrong of [
      { agent: "claude" },
      { provider: "pm.local.claude" },
      { agent: label },
      { provider: "pm.local.grok" },
      { provider: provider.toUpperCase() },
      { provider: "pm.shared.unknown" },
    ]) {
      assert.equal(validRecipient({ ...shared, ...wrong }), false);
    }
  });
}
