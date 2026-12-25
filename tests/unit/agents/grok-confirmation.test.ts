import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test, type TestContext } from "node:test";
import { proposalSession } from "../../../server/agents/proposal-session.ts";
import { reviewPage } from "../../../server/lessons/inbox/review.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { access } from "../../../server/store/access.ts";
import { read } from "../../../server/store/read.ts";
import { call, draft, pipe } from "../mcp/proposal-pipe.ts";
import { enrollment } from "../projects/proposal-fixture.ts";

function operator(t: TestContext, approved = true) {
  const f = enrollment(t);
  if (approved) f.change("apply", ["grok"]);
  const phases: string[] = [];
  const previews: Record<string, string>[] = [];
  const cancelled = new Int32Array(1);
  const build = f.builds.grok;
  const mac = {
    live: true,
    reply: (nonce: string): Record<string, unknown> => ({
      nonce,
      confirmed: "yes",
    }),
    onBegin: () => {},
  };
  const session = proposalSession(
    f.directory,
    f.repo.root,
    () => mac.live,
    (message) => {
      const fields = message as Record<string, string>;
      const { phase, nonce } = fields;
      phases.push(phase);
      if (phase === "join")
        return { nonce, agent: "grok", build, mode: "grok-confirm" };
      if (phase === "confirm") {
        previews.push(fields);
        return mac.reply(nonce);
      }
      if (phase === "begin") {
        mac.onBegin();
        return { nonce, ticket: randomUUID() };
      }
      return { nonce };
    },
  );
  assert.equal(session.recallOnly, false);
  assert.equal(session.confirmation, true);
  const offer = (raw: unknown = f.raw) => session.execute(raw, cancelled);
  return { ...f, mac, cancelled, phases, previews, offer };
}

test("the preview and the only pending copy share normalized text, source and destination", (t) => {
  const { mac, offer, home, repo, origin, raw, phases, previews } = operator(t);
  const { operation, symptom, problem, fix, check } = raw;
  const fields = { operation, symptom, problem, fix, check };
  raw.problem = "  Read   only the first page ";
  let time = 0;
  t.mock.method(performance, "now", () => time);
  mac.reply = (nonce) => {
    time += 90_100;
    raw.problem = "Changed while the operator was reviewing";
    return { nonce, confirmed: "yes" };
  };
  offer();
  const nonce = previews[0].nonce;
  assert.deepEqual(previews, [
    { phase: "confirm", nonce, checkout: repo.root, home, ...fields },
  ]);
  assert.deepEqual(phases.slice(0, 3), ["join", "confirm", "begin"]);
  assert.equal(phases.filter((p) => p === "reserve").length, 1);
  const page = (kind: "pending" | "saved") =>
    read(home, repo.project, (s) =>
      reviewPage(s, origin, repo.revision, kind, 0),
    ).items;
  const pending = page("pending");
  assert.deepEqual(pending, [
    {
      ...fields,
      agents: ["grok"],
      sameRevision: true,
      blocked: false,
      ref: pending[0].ref,
    },
  ]);
  assert.deepEqual(page("saved"), []);
});

test("decline ends previews without disclosing the decision to the client", async (t) => {
  const { mac, stored, offer, previews } = operator(t);
  const { ask } = pipe(
    t,
    async (raw) => {
      offer(raw);
    },
    undefined,
    "confirm",
  );
  mac.reply = (nonce) => ({ nonce, denied: "true" });
  const denied = await ask(call(1));
  mac.reply = (nonce) => ({ nonce, confirmed: "yes" });
  const later = await ask(
    call(1, { ...draft, problem: "The runner omitted deeper suites" }),
  );
  assert.deepEqual(denied, later);
  assert.match(denied.result.content[0].text, /Delivery is unconfirmed/);
  assert.equal(stored().installed, false);
  assert.equal(previews.length, 1);
});

test("a connection that missed approval cannot show a prompt later", (t) => {
  const { change, offer, phases } = operator(t, false);
  change("apply", ["grok"]);
  offer();
  assert.deepEqual(phases, ["join"]);
});

test("invalid and redirected proposals never reach the operator", (t) => {
  const { offer, raw, phases } = operator(t);
  for (const extra of [
    { home: "elsewhere" },
    { check: "untested" },
    { fix: "/private/input" },
    { approved: true },
  ])
    offer({ ...raw, ...extra });
  assert.deepEqual(phases, ["join"]);
});

for (const change of [
  "cancelled",
  "client lost",
  "revoked",
  "learning renewed",
  "revision",
  "at begin",
]) {
  test(
    change + " invalidates the confirmed suggestion before reservation",
    (t) => {
      const f = operator(t);
      const { mac, offer, repo, phases, stored, cancelled } = f;
      const advance = () =>
        f.git("-C", repo.root, "commit", "--allow-empty", "-qm", "later");
      let changed = false;
      mac.reply = (nonce) => {
        if (change === "cancelled") Atomics.store(cancelled, 0, 1);
        if (change === "client lost") mac.live = false;
        if (change === "revision") advance();
        if (change === "at begin")
          mac.onBegin = () => {
            advance();
            changed = true;
          };
        // These operations would fail if the preview kept a read lock.
        if (change === "revoked") f.change("revoke", ["grok"]);
        if (change === "learning renewed")
          access(f.home, repo.project, (s) => {
            setLearning(s, repo.project, false);
            setLearning(s, repo.project, true);
          });
        if (change !== "at begin") changed = true;
        return { nonce, confirmed: "yes" };
      };
      offer();
      assert.equal(changed, true);
      assert.deepEqual(
        phases,
        change === "at begin"
          ? ["join", "confirm", "begin", "live"]
          : ["join", "confirm"],
      );
      assert.equal(stored().installed, false);
    },
  );
}
