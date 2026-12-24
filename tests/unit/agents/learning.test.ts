import { test } from "node:test";
import assert from "node:assert/strict";
import { lab, host } from "./learning-peer.ts";
import { example } from "../lessons/fixture.ts";
import { signal, rule } from "../lessons/proof.ts";
import { empty, sharing } from "../lessons/sharing/fixture.ts";
import { chatTools, manualTools, tools } from "../../../server/mcp/tools.ts";
import {
  observationSchema,
  signalSchema,
} from "../../../server/lessons/contract.ts";

const report = "report_lesson",
  recall = "recall_lessons";
const skipped = { version: 1, status: "skipped" };

test("only fresh supported hosts and opted-in primary chats get learning tools", (t) => {
  const { p, open, opt } = lab(t);
  for (const agent of ["cursor", "grok-build", "codex-desktop", "grok"])
    p.allow(agent);
  const prior = open("codex", host);
  opt();
  for (const client of [
    prior,
    open("codex"),
    open("cursor", host),
    open("grok-build", host),
    open("claude", { ...host, version: 2 as 1 }),
  ]) {
    assert.deepEqual(client.tools(), chatTools);
    assert.throws(() => client.call(report, example));
  }
  for (const agent of ["codex", "claude", "codex-desktop", "grok"]) {
    const client = open(agent, host);
    const result = client.request("initialize", {
      protocolVersion: "2025-06-18",
    });
    assert.ok("instructions" in result);
    assert.match(
      result.instructions ?? "",
      /Optional lesson tools support version 1/,
    );
    const extra = client.tools().slice(chatTools.length);
    assert.deepEqual(
      extra.map((t) => t.inputSchema),
      [observationSchema, signalSchema],
    );
    assert.deepEqual(client.call(report, example), skipped);
    assert.deepEqual(client.call(recall, signal), empty);
  }
  for (const catalog of [tools, manualTools])
    assert.equal(
      catalog.some((t) => [report, recall].includes(t.name)),
      false,
    );
  assert.deepEqual(p.snapshot(), []);
});

test("a checked resolution reaches a separate authorized task without its private handoff", (t) => {
  const { p, open, opt } = lab(t);
  opt();
  const a = open("claude", host);
  const choice = a.fresh();
  assert.deepEqual(a.call(report, example), skipped);
  a.save(choice.receipt);
  const original = p.snapshot();
  assert.deepEqual(a.call(report, example), {
    version: 1,
    status: "candidate",
  });
  assert.deepEqual(a.call(report, example), {
    version: 1,
    status: "duplicate",
  });
  assert.deepEqual(p.snapshot(), original);
  const b = open("codex", host);
  const menu = b.call("list_tasks");
  assert.equal(menu.choices.length, 1);
  const fresh = b.call("choose_task", { choice: menu.start });
  assert.equal(fresh.handoff, null);
  assert.deepEqual(b.call(recall, signal), empty);
  const saved = b.call("autosave", {
    receipt: fresh.receipt,
    title: "Calendar layout",
    next: "Confirm columns",
  });
  assert.deepEqual(b.call(recall, { ...signal, operation: "render" }), empty);
  assert.deepEqual(b.call(recall, signal), { ...empty, hints: [rule.hint] });
  assert.deepEqual(p.snapshot()[0], original[0]);
  const writer = p.open();
  const entry = writer
    .list()
    .choices.find((item) => item.title === "Calendar layout");
  assert.ok(entry);
  const selected = writer.choose(entry.choice);
  assert.equal(selected.version, saved.version);
  const updated = writer.save(selected.receipt, "Confirm rows");
  assert.equal(updated.reviewRequired, true);
  assert.equal(updated.version, saved.version);
  p.approve("Confirm rows", "Calendar layout");
  const current = p.snapshot();
  assert.deepEqual(b.call(report, example), skipped);
  assert.deepEqual(b.call(recall, signal), empty);
  assert.deepEqual(a.call(recall, signal), { ...empty, hints: [rule.hint] });
  assert.deepEqual(p.snapshot(), current);
  b.call("close_memory");
  assert.throws(() => b.call(recall, signal));
  opt(false);
  opt();
  assert.deepEqual(a.call(report, example), skipped);
  assert.deepEqual(a.call(recall, signal), empty);
  p.allow("claude", false);
  assert.throws(() => a.call(recall, signal));
});

test("malformed requests and missing, ambiguous or failing checks cannot promote reports", (t) => {
  for (const checks of [
    [],
    [rule, rule],
    [
      {
        ...rule,
        measure() {
          throw Error("private check");
        },
      },
    ],
  ]) {
    const { p, open, opt } = lab(t);
    opt();
    const a = open("codex", { version: 1, rules: () => checks });
    const saved = a.save(a.fresh().receipt);
    for (const input of [
      { ...example, version: "1" },
      { ...example, verified: true },
      { ...example, failed: "secret" },
      { ...example, source: "guess" },
      null,
    ])
      assert.deepEqual(a.call(report, input), skipped);
    assert.deepEqual(a.call(report, example), {
      version: 1,
      status: "candidate",
    });
    assert.deepEqual(a.call(recall, { ...signal, source: "other" }), empty);
    assert.deepEqual(a.call(recall, signal), empty);
    const pending = a.call("autosave", {
      receipt: saved.receipt,
      next: "Confirm totals",
    });
    assert.equal(pending.reviewRequired, true);
    assert.equal(pending.version, saved.version);
    assert.equal(p.snapshot().length, 1);
  }
});

test("a changed peer cannot finish verification or use the retained attempt", (t) => {
  const { p, open, opt } = lab(t);
  opt();
  const a = open("codex", {
    version: 1,
    rules: () => [
      {
        ...rule,
        measure(target) {
          a.proof.role = "worker";
          return rule.measure(target);
        },
      },
    ],
  });
  a.save(a.fresh().receipt);
  assert.deepEqual(a.call(report, example), skipped);
  assert.equal(
    p.store((s) => s.db.prepare("PRAGMA user_version").get()?.user_version),
    5,
  );
  assert.throws(() => a.call(report, example));
});

test("consent or grant loss during measurement withholds the report receipt", (t) => {
  for (const change of ["withdraw", "revoke"]) {
    const { p, open, opt } = lab(t);
    opt();
    let measured = false;
    const a = open("codex", {
      version: 1,
      rules: () => [
        {
          ...rule,
          measure(target) {
            if (change === "withdraw") opt(false);
            else p.allow("codex", false);
            measured = true;
            return rule.measure(target);
          },
        },
      ],
    });
    a.save(a.fresh().receipt);
    const before = p.snapshot();
    const result = a.call(report, example);
    assert.ok(measured);
    assert.deepEqual(result, skipped);
    assert.equal(
      p.store((s) => s.db.prepare("PRAGMA user_version").get()?.user_version),
      5,
    );
    assert.deepEqual(p.snapshot(), before);
  }
});

test("cross-project use requires a current local approval on every request", (t) => {
  const shared = sharing(t);
  const { open } = lab(t, shared.b);
  const c = open("codex", {
    version: 1,
    rules: () => [rule],
    share: () => shared.p,
  });
  c.save(c.fresh().receipt);
  assert.deepEqual(c.call(recall, signal), empty);
  assert.ok(shared.approve());
  assert.deepEqual(c.call(recall, signal), shared.expected);
  assert.equal(shared.b.submit(), "candidate");
  assert.equal(shared.b.verify(), "verified");
  assert.deepEqual(c.call(recall, signal), {
    ...empty,
    hints: [rule.hint, shared.p.text],
  });
  assert.ok(shared.revoke());
  assert.deepEqual(c.call(recall, signal), { ...empty, hints: [rule.hint] });
});
