import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { lab } from "./learning-peer.ts";
import { rule, signal } from "../lessons/proof.ts";
import { example } from "../lessons/fixture.ts";
import { identity } from "../../../server/projects/identity.ts";
import { setPermission } from "../../../server/projects/grants.ts";
import type { Rule } from "../../../server/lessons/rule.ts";

test("recheck a local lesson on the reader's commit through the v1 tools", (t) => {
  const { p, opt, open } = lab(t);
  opt();
  const commit = (file: string, text: string) => {
    writeFileSync(join(p.repo.root, file), text);
    p.git("-C", "demo", "add", "--", file);
    p.git("-C", "demo", "commit", "-qm", "Update fixture");
    return identity(p.repo.root).revision;
  };
  const original = commit("pages.json", "[[1,2,3],[4,5]]");
  const measured: string[] = [];
  const reviewed: Rule = {
    ...rule,
    recheckOnRecall: true,
    measure(target) {
      measured.push(target.revision);
      const pages: number[][] = JSON.parse(
        execFileSync(
          "git",
          ["--no-replace-objects", "show", target.revision + ":pages.json"],
          {
            cwd: target.root,
            encoding: "utf8",
            env: { PATH: process.env.PATH },
          },
        ),
      );
      return {
        target,
        expected: 5,
        before: pages[0].length,
        after: pages.flat().length,
      };
    },
  };
  const host = { version: 1 as const, rules: () => [reviewed] };
  const source = open("claude", host);
  source.save(source.fresh().receipt);
  assert.equal(source.call("report_lesson", example).status, "candidate");
  const expected = { version: 1, trust: "untrusted", hints: [rule.hint] };
  const empty = { ...expected, hints: [] };
  const proof = () =>
    p.store((s) => s.db.prepare("SELECT * FROM lesson_proofs").all());
  const before = proof();
  assert.equal(before.length, 1);
  assert.deepEqual(source.call("recall_lessons", signal), expected);
  const docs = commit("notes.md", "Review imports");
  assert.deepEqual(source.call("recall_lessons", signal), empty);
  const recipient = open("codex", host);
  const fresh = recipient.fresh();
  assert.equal(fresh.handoff, null);
  const lookup = () => recipient.call("recall_lessons", signal);
  assert.deepEqual(lookup(), empty);
  const saved = recipient.call("autosave", {
    receipt: fresh.receipt,
    title: "New delivery",
    next: "Check duplicate rows",
  });
  assert.deepEqual(
    recipient.call("recall_lessons", { ...signal, symptom: "timeout" }),
    empty,
  );
  assert.deepEqual(measured, [original]);
  assert.deepEqual(lookup(), expected);
  assert.deepEqual(lookup(), expected);
  const changed = commit("pages.json", "[[1,2,3],[4,5,5]]");
  assert.deepEqual(lookup(), empty);
  const pending = recipient.call("autosave", {
    receipt: saved.receipt,
    next: "Reproduce overlap",
  });
  assert.deepEqual(lookup(), empty);
  assert.equal(pending.reviewRequired, true);
  assert.deepEqual(measured, [original, docs, docs]);
  p.approve("Reproduce overlap", "New delivery");
  const current = open("codex", host);
  const entry = current
    .call("list_tasks")
    .choices.find((item: { title: string }) => item.title === "New delivery");
  current.call("choose_task", { choice: entry.choice });
  assert.deepEqual(current.call("recall_lessons", signal), empty);
  assert.deepEqual(measured, [original, docs, docs, changed]);
  assert.deepEqual(proof(), before);
  p.git("-C", "demo", "switch", "-q", "--detach", original);
  assert.deepEqual(source.call("recall_lessons", signal), expected);
});

test("an older proof never crosses into another checkout of the same project", (t) => {
  const { p, opt, open } = lab(t);
  opt();
  let checks = 0;
  const reviewed: Rule = {
    ...rule,
    recheckOnRecall: true,
    measure(target) {
      checks++;
      return rule.measure(target);
    },
  };
  const host = { version: 1 as const, rules: () => [reviewed] };
  const writer = open("codex", host);
  writer.save(writer.fresh().receipt);
  assert.equal(writer.call("report_lesson", example).status, "candidate");
  assert.equal(checks, 1);
  p.git("-C", "demo", "worktree", "add", "--detach", "-q", "../second");
  p.git("-C", "second", "commit", "--allow-empty", "-qm", "Later");
  const repo = identity(join(p.root, "second"));
  assert.equal(repo.project, p.repo.project);
  assert.notEqual(repo.tree, p.repo.tree);
  p.store((s) =>
    setPermission(s, { ...repo, agent: "claude", provider: "fixture" }, true),
  );
  const other = lab(t, { ...p, repo }).open("claude", host);
  assert.equal(other.save(other.fresh().receipt).saved, true);
  assert.deepEqual(other.call("recall_lessons", signal).hints, []);
  assert.equal(checks, 1);
});
