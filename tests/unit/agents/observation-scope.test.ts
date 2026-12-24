import assert from "node:assert/strict";
import { test } from "node:test";
import { lab, host } from "./learning-peer.ts";
import { example } from "../lessons/fixture.ts";
import { rule, signal } from "../lessons/proof.ts";
import { totals } from "../../../server/lessons/evaluation/totals.ts";
import { forget } from "../../../server/retention/forget.ts";
import { identity } from "../../../server/projects/identity.ts";
import type { Rule } from "../../../server/lessons/rule.ts";

test("invalidation before or during grading leaves the attempt unresolved", (t) => {
  for (const change of [
    "permission",
    "opt-in",
    "commit",
    "save",
    "disconnect",
    "forget",
    "recall-input",
    "replay-revision",
  ]) {
    const { open, opt, p } = lab(t);
    opt();
    let advance = false;
    const reviewed: Rule =
      change === "replay-revision"
        ? {
            ...rule,
            recheckOnRecall: true,
            measure(target) {
              if (advance)
                p.git(
                  "-C",
                  "demo",
                  "commit",
                  "--allow-empty",
                  "-qm",
                  "Advance",
                );
              return rule.measure(target);
            },
          }
        : rule;
    const local = { ...host, rules: () => [reviewed] };
    const source = open("claude", local);
    source.save(source.fresh().receipt);
    assert.equal(source.call("report_lesson", example).status, "candidate");
    if (change === "replay-revision")
      p.git("-C", "demo", "commit", "--allow-empty", "-qm", "Reader revision");
    const agent = open("codex", local);
    const saved = agent.save(agent.fresh().receipt);
    const token = Object.freeze({});
    let input = token;
    const counts = totals(p.repo.project, reviewed);
    let graded = false;
    const observation = agent.observe(counts, {
      input: () => input,
      witness: (sample) => sample,
      grade(sample) {
        if (change === "opt-in") opt(false);
        if (change === "commit")
          p.git("-C", "demo", "commit", "--allow-empty", "-qm", "Advance");
        if (change === "forget")
          p.store((s) => {
            const row = s.db
              .prepare(
                "SELECT source,task,tree FROM lesson_proofs JOIN records ON source=records.id JOIN sessions ON session=sessions.id",
              )
              .get() as { source: string; tree: string; task: string };
            forget(s, row, row.source);
          });
        graded = true;
        return { sample, expected: 5, actual: 5 };
      },
    });
    assert.ok(observation);
    if (change === "recall-input") input = Object.freeze({});
    const expected = { version: 1, trust: "untrusted", hints: [rule.hint] };
    assert.deepEqual(agent.call("recall_lessons", signal), expected);
    if (change === "recall-input") {
      input = token;
      observation.method();
    }
    if (change === "replay-revision") {
      const revision = identity(p.repo.root).revision;
      advance = true;
      assert.deepEqual(agent.call("recall_lessons", signal), {
        ...expected,
        hints: [],
      });
      advance = false;
      assert.notEqual(identity(p.repo.root).revision, revision);
      p.git("-C", "demo", "switch", "-q", "--detach", revision);
      observation.method();
    }
    if (change === "permission") p.allow("codex", false);
    if (change === "save") {
      assert.equal(
        agent.call("autosave", {
          receipt: saved.receipt,
          next: "Rerun the comparison",
        }).reviewRequired,
        true,
      );
      assert.equal(agent.call("report_lesson", example).status, "skipped");
    }
    if (change === "disconnect") agent.proof.role = "secondary";
    observation.finish();
    assert.equal(
      graded,
      ["opt-in", "commit", "forget"].includes(change),
      change,
    );
    assert.equal(counts().started, 1);
    assert.equal(counts().completed, 0, change);
    assert.equal(counts().matched, 0);
  }
});

test("a series cannot start after recall or borrow another connection's input", (t) => {
  const { open, opt, p } = lab(t);
  opt();
  const counts = totals(p.repo.project, rule);
  const token = Object.freeze({});
  const probe = {
    input: () => token,
    witness: () => undefined,
    grade: () => undefined,
  };
  const late = open("codex", host);
  late.save(late.fresh().receipt);
  late.call("recall_lessons", signal);
  assert.equal(late.observe(counts, probe), undefined);
  const a = open("codex", host),
    b = open("claude", host);
  a.save(a.fresh().receipt);
  b.save(b.fresh().receipt);
  const first = a.observe(counts, probe);
  assert.ok(first);
  assert.equal(b.observe(counts, probe), undefined);
  b.call("recall_lessons", signal);
  first.finish();
  assert.equal(counts().consulted, 0);
  assert.equal(counts().neither.unknown, 1);
  const freshToken = Object.freeze({});
  assert.equal(
    a.observe(counts, { ...probe, input: () => freshToken }),
    undefined,
  );
  const finished = counts();
  assert.equal(finished.started, 1);
  assert.deepEqual(a.call("recall_lessons", signal), {
    version: 1,
    trust: "untrusted",
    hints: [],
  });
  assert.deepEqual(counts(), finished);
});
