import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import { proofFixture, rule, signal } from "./proof.ts";
import {
  guidance,
  signal as validate,
} from "../../../server/lessons/validate.ts";
import { signalSchema } from "../../../server/lessons/contract.ts";
import { selection } from "../../../server/store/selection.ts";
import type { Rule } from "../../../server/lessons/rule.ts";

const none = { version: 1, trust: "untrusted", hints: [] };
test("validate both directions and strip all extra fields from the fallback", () => {
  for (const invalid of [
    null,
    { ...signal, version: "1" },
    { ...signal, task: "private" },
    { ...signal, symptom: "unknown" },
    { ...signal, operation: "IMPORT" },
  ])
    assert.equal(validate(invalid), null);
  const good = { ...none, hints: [rule.hint] };
  for (const invalid of [
    null,
    { ...good, version: 2 },
    { ...good, trust: "trusted" },
    { ...good, source: "hidden" },
    { ...good, hints: ["ok", "a", "b", "c"] },
    { ...good, hints: ["ok", "ok"] },
    { ...good, hints: ["ok", "unsafe/path"] },
    { ...good, hints: ["a".repeat(161)] },
    { ...good, hints: [{}] },
    { ...good, hints: Array(1) },
  ])
    assert.deepEqual(guidance(invalid), none);
  const out = guidance(good);
  good.hints[0] = "change";
  assert.deepEqual(out.hints, [rule.hint]);
  assert.ok(Object.isFrozen(out.hints));
});

test("one exact match across all 48 signals returns just the reviewed hint", (t) => {
  const p = proofFixture(t);
  assert.equal(p.choice.handoff, null);
  p.submit();
  assert.deepEqual(p.read(), none);
  assert.equal(p.verify(), "verified");
  const before = p.snapshot();
  let matched = 0,
    total = 0;
  for (const operation of signalSchema.properties.operation.enum) {
    for (const symptom of signalSchema.properties.symptom.enum) {
      const exact =
        operation === signal.operation && symptom === signal.symptom;
      const result = p.read({ version: 1, operation, symptom });
      assert.deepEqual(result, exact ? { ...none, hints: [rule.hint] } : none);
      if (result.hints.length) matched++;
      total++;
    }
  }
  assert.deepEqual({ matched, total }, { matched: 1, total: 48 });
  assert.deepEqual(p.read(signal, []), none);
  assert.deepEqual(p.read(signal, [{ ...rule, revision: 2 }]), none);
  assert.deepEqual(p.read({ ...signal, extra: "leak" }), none);
  assert.deepEqual(p.snapshot(), before);
  assert.deepEqual(proofFixture(t).read(), none);
});

test("active selection, live consent, exact grant and current revision are required", (t) => {
  const p = proofFixture(t);
  p.submit();
  p.verify();
  for (const patch of [{ version: 0 }, { epoch: "past" }, { task: "" }])
    assert.deepEqual(p.read(signal, [rule], { ...p.bound, ...patch }), none);
  for (const patch of [{ task: p.context.task }, { grant: "expired" }])
    assert.throws(() => p.read(signal, [rule], { ...p.bound, ...patch }));
  assert.deepEqual(p.read().hints, [rule.hint]);
  p.git("-C", "demo", "commit", "--allow-empty", "-qm", "Advance");
  assert.deepEqual(p.read(), none);
  p.allow("claude", false);
  assert.throws(() => p.read());
  p.allow("claude");
  assert.throws(() => p.read());
});

test("recall requires an eligible checkpoint belonging to the reader's task", (t) => {
  const p = proofFixture(t);
  p.submit();
  assert.equal(p.verify(), "verified");
  const expected = { ...none, hints: [rule.hint] };
  assert.deepEqual(p.read(), expected);
  const scope = { tree: p.bound.owner.tree, task: p.bound.task };
  const head = p.store((s) => selection(s.db, scope));
  assert.ok(head.checkpoint);
  for (const checkpoint of [randomUUID(), p.source, head.checkpoint]) {
    p.store((s) =>
      s.db
        .prepare(
          "UPDATE handoff_selection SET checkpoint=? WHERE tree=? AND task=?",
        )
        .run(checkpoint, scope.tree, scope.task),
    );
    assert.deepEqual(
      { ...p.store((s) => selection(s.db, scope)) },
      {
        checkpoint,
        version: p.bound.version,
      },
    );
    assert.deepEqual(
      p.read(),
      checkpoint === head.checkpoint ? expected : none,
    );
  }
  const resumed = p.open("claude");
  const choice = resumed.choose(
    resumed.list().choices.find((entry) => entry.title === "Another import")!
      .choice,
  );
  assert.equal(resumed.session.task, p.bound.task);
  p.reader.close();
  assert.deepEqual(
    p.read(signal, [rule], {
      ...p.bound,
      owner: resumed.c,
      version: choice.version,
    }),
    expected,
  );
});

test("revised rules for the same method can be verified across tasks", (t) => {
  const p = proofFixture(t);
  p.submit();
  assert.equal(p.verify(), "verified");
  const updated = { ...rule, revision: 2 };
  assert.deepEqual(p.read(signal, [updated]), none);
  assert.equal(p.verifyAnother(updated, "Check revised imports"), "verified");
  assert.deepEqual(p.read(signal, [updated]).hints, [updated.hint]);
  const edited = {
    ...updated,
    hint: "Recount imported rows after every page.",
  };
  assert.deepEqual(p.read(signal, [edited]), none);
  assert.equal(p.verifyAnother(edited, "Check imports again"), "verified");
  assert.deepEqual(p.read(signal, [edited]).hints, [edited.hint]);
});

test("rank at most three distinct hints deterministically and suppress contradictions across tasks", (t) => {
  const p = proofFixture(t);
  p.submit();
  p.verify();
  const catalog: Rule[] = [rule];
  function add(probe: Rule) {
    const title = "Check import " + catalog.length;
    catalog.push(probe);
    return p.verifyAnother(probe, title);
  }
  assert.equal(add(rule), "verified");
  assert.deepEqual(p.read(signal, catalog).hints, [rule.hint]);
  assert.equal(
    add({
      ...rule,
      resolution: "Check the final batch first",
      hint: "Inspect final batches.",
    }),
    "disputed",
  );
  assert.deepEqual(p.read(signal, catalog), none);
  for (let i = 1; i <= 4; i++) {
    assert.equal(
      add({
        ...rule,
        failed: "Skipped batch " + i,
        hint: "Inspect batch " + i,
      }),
      "verified",
    );
  }
  const top = p.read(signal, catalog);
  assert.equal(new Set(top.hints).size, 3);
  assert.ok(top.hints.every((h) => h.startsWith("Inspect batch ")));
  assert.deepEqual(p.read(signal, catalog.reverse()), top);
});
