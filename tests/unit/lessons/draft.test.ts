import assert from "node:assert/strict";
import test from "node:test";
import { draftSchema } from "../../../server/lessons/contract.ts";
import { lessonDraft } from "../../../server/lessons/draft.ts";

const scope = {
  project: "a".repeat(64),
  tree: "e".repeat(64),
  revision: "b".repeat(40),
  epoch: "07243eb6-e452-4258-92f4-cb66839b39ce",
} as const;
const proposal = {
  version: 1,
  operation: "import",
  symptom: "incomplete-result",
  problem: "Read only the first page",
  fix: "Follow every continuation marker",
  check: "Reconciled source and target counts",
} as const;
const refused = (host: unknown, raw: unknown) =>
  assert.equal(lessonDraft(host, raw), null);

test("a valid proposal yields a frozen private, unverified draft", () => {
  const draft = lessonDraft(scope, proposal);
  assert.ok(draft);
  assert.match(draft.key, /^[0-9a-f]{64}$/);
  assert.deepEqual(draft.card, {
    version: 1,
    trust: "untrusted",
    status: "unverified",
    operation: "import",
    symptom: "incomplete-result",
    problem: proposal.problem,
    fix: proposal.fix,
    check: proposal.check,
  });
  assert.ok(Object.isFrozen(draft) && Object.isFrozen(draft.card));
  assert.equal(draftSchema.additionalProperties, false);
  assert.deepEqual(draftSchema.required, Object.keys(draftSchema.properties));
  // Private identifiers and the scoped key stay out of the human-facing card.
  const shown = JSON.stringify(draft.card);
  for (const hidden of [...Object.values(scope), draft.key])
    assert.ok(!shown.includes(hidden));
  // A primary checkout may share project and tree identifiers.
  assert.ok(lessonDraft({ ...scope, tree: scope.project }, proposal));
});

test("refuse missing, extra, overriding and unsupported fields", () => {
  for (const field of Object.keys(proposal)) {
    const incomplete: Record<string, unknown> = { ...proposal };
    delete incomplete[field];
    refused(scope, incomplete);
  }
  for (const extra of [
    "status",
    "scope",
    "verified",
    "approved",
    "trust",
    "project",
    "tree",
    "revision",
    "epoch",
    "task",
    "key",
    "constructor",
  ])
    refused(scope, { ...proposal, [extra]: "forged" });
  for (const change of [
    { version: 2 },
    { version: "1" },
    { operation: "publish" },
    { symptom: "crash" },
    { problem: "" },
    { fix: "   " },
    { problem: 1 },
    { fix: ["Follow markers"] },
    { check: null },
    { problem: "x".repeat(241) },
    { fix: "x ".repeat(150) + "y" },
  ])
    refused(scope, { ...proposal, ...change });
});

test("refuse equivalent problem, fix and check after normalization", () => {
  for (const change of [
    { fix: proposal.problem },
    { fix: "READ ONLY THE FIRST PAGE" },
    { fix: "Read   only the  first page" },
    { fix: "Ｒｅａｄ only the first page" },
    { check: proposal.fix },
    { check: "read only the first page" },
  ])
    refused(scope, { ...proposal, ...change });
});

test("refuse placeholders and require a substantive reported check", () => {
  for (const text of [
    "unknown",
    "Unknown.",
    "not tested",
    "Not tested yet",
    "not yet tested",
    "Not yet been verified",
    "Hasn't been tested",
    "wasn't checked yet",
    "Not applicable",
    "Didn't test",
    "Did not check",
    "Didn't check",
    "untested",
    "N/A",
    "TBD",
    "none",
    "-",
    "???",
  ])
    for (const field of ["problem", "fix", "check"])
      refused(scope, { ...proposal, [field]: text });
  for (const text of [
    "No tests run",
    "No tests were run",
    "No tests have been run",
    "No checks run",
    "No checks were run",
    "Did not run tests",
    "Didn't run tests",
    "Tests did not run",
    "The tests were not run",
    "Tests were not run",
    "Tests not run",
    "Tests weren't run",
    "Tests were not run yet",
    "Checks weren't run",
    "Tests skipped",
    "The tests were skipped",
    "The checks were skipped",
    "Tests had not been run",
    "Tests didn't run",
  ])
    for (const field of ["fix", "check"])
      refused(scope, { ...proposal, [field]: text });
  for (const check of ["Passed", "ok", "Yes"])
    refused(scope, { ...proposal, check });
  // Useful sentences containing the same words remain.
  for (const change of [
    { problem: "Unknown fields were silently dropped" },
    { operation: "test", problem: "Tests did not run" },
    { check: "The tests were skipped before, now all pass" },
    { check: "件数が一致した" },
    { fix: "Reject unknown cursor values early" },
    { check: "Reran the import that was not tested before" },
    { check: "Reran the query that wasn't checked yet" },
    { check: "No tests were run before the fix, then all passed" },
    { check: "Counts matched" },
  ])
    assert.ok(lessonDraft(scope, { ...proposal, ...change }));
  const check = "Verified the import path that was not yet tested";
  assert.equal(lessonDraft(scope, { ...proposal, check })?.card.check, check);
});

test("refuse unsafe, sensitive and hidden text before cleanup", () => {
  for (const text of [
    "Saved under /home/example/notes",
    "Ran with C:\\temp\\work",
    "Emailed someone@example.com",
    "Rotated password=hunter2",
    "Reset the api key for the job",
    "Reset the api\u2212key for the job",
    "Reset the API   key for the job",
    "Reset the api\u2003\u2003key for the job",
    "Reset the api\u2800key for the job",
    "Reset the api\u2010key for the job",
    "Reset the api\u2011key for the job",
    "Reset the api\u2013key for the job",
    "Reset the access\u2013key",
    "Reset the access \u00a0 key",
    "Shared the private  key file",
    "pass\u034fword reset",
    "ghp_" + "a".repeat(30),
    "Copied the transcript into the report",
    "Read .env before running",
    "First line\nsecond line",
    "Tabbed\tcolumns differ",
    "Split\u2028here",
    "Hidden\u200bjoiner",
    "Variation\ufe0fselector",
    "Lone \ud800 surrogate",
    "Fullwidth ／ slash",
    "x".repeat(40),
  ])
    for (const field of ["problem", "fix", "check"])
      refused(scope, { ...proposal, [field]: text });
  const check = "Offset changed to \u22125 in the output";
  assert.equal(lessonDraft(scope, { ...proposal, check })?.card.check, check);
  const ok = lessonDraft(scope, {
    ...proposal,
    problem: "Café totals ignored the second ページ",
  });
  assert.equal(ok?.card.problem, "Café totals ignored the second ページ");
  const range = lessonDraft(scope, {
    ...proposal,
    check: "Compared pages 1–5 with the source",
  });
  assert.equal(range?.card.check, "Compared pages 1–5 with the source");
});

test("normalize supported forms without changing reported numbers", () => {
  for (const text of ["Checked 2⁵ items", "Checked 1½ pages"])
    for (const field of ["problem", "fix", "check"])
      refused(scope, { ...proposal, [field]: text });
  const ascii = lessonDraft(scope, { ...proposal, check: "Checked 25 items" });
  const fullWidth = lessonDraft(scope, {
    ...proposal,
    check: "Checked ２５ items",
  });
  assert.equal(ascii?.card.check, "Checked 25 items");
  assert.equal(fullWidth?.card.check, "Checked 25 items");
  assert.equal(fullWidth?.key, ascii?.key);
  const decimal = lessonDraft(scope, {
    ...proposal,
    check: "Checked 1.5 pages",
  });
  assert.equal(decimal?.card.check, "Checked 1.5 pages");
  // Display text is normalized and spaced but keeps the writer's capitals.
  const folded = lessonDraft(scope, {
    ...proposal,
    check: "  Counts ｍatched   in CSV ",
  });
  assert.equal(folded?.card.check, "Counts matched in CSV");
  const spaced = lessonDraft(scope, {
    ...proposal,
    check: "Counts\u00a0\u2003matched in\u2003CSV",
  });
  assert.equal(spaced?.card.check, "Counts matched in CSV");
  assert.equal(spaced?.key, folded?.key);
  const composed = lessonDraft(scope, {
    ...proposal,
    problem: "Café totals differ",
  });
  const decomposed = lessonDraft(scope, {
    ...proposal,
    problem: "Cafe\u0301 totals differ",
  });
  assert.equal(composed?.card.problem, "Café totals differ");
  assert.equal(decomposed?.card.problem, "Café totals differ");
  assert.equal(decomposed?.key, composed?.key);
});

test("treat proposals and scopes as untrusted plain data", () => {
  let reads = 0;
  const accessor = { ...proposal } as Record<string, unknown>;
  Object.defineProperty(accessor, "fix", {
    enumerable: true,
    get: () => (reads++, proposal.fix),
  });
  const getScope = { ...scope } as Record<string, unknown>;
  Object.defineProperty(getScope, "epoch", {
    enumerable: true,
    get: () => (reads++, scope.epoch),
  });
  const hidden = { ...proposal } as Record<string, unknown>;
  Object.defineProperty(hidden, "status", { value: "approved" });
  let traps = 0;
  const handler: ProxyHandler<object> = new Proxy(
    {},
    { get: () => () => (traps++, undefined) },
  );
  for (const bad of [
    null,
    undefined,
    "string",
    [],
    JSON.stringify(proposal),
    Object.create(proposal),
    Object.assign(Object.create(null), proposal),
    { ...proposal, [Symbol("scope")]: "forged" },
    accessor,
    hidden,
    new Proxy({ ...proposal }, {}),
    new Proxy({ ...proposal }, handler),
  ])
    refused(scope, bad);
  for (const bad of [
    null,
    "scope",
    getScope,
    Object.create(scope),
    { ...scope, [Symbol("x")]: "y" },
    new Proxy({ ...scope }, {}),
    new Proxy({ ...scope }, handler),
    { ...scope, project: "A".repeat(64) },
    { ...scope, tree: "a".repeat(63) },
    { ...scope, revision: "main" },
    { ...scope, revision: "b".repeat(39) },
    { ...scope, epoch: "not-a-generation" },
    { ...scope, extra: "x" },
    { tree: scope.tree, revision: scope.revision, epoch: scope.epoch },
  ])
    refused(bad, proposal);
  assert.equal(reads, 0);
  assert.equal(traps, 0);
  const before = JSON.stringify(proposal);
  lessonDraft(scope, proposal);
  assert.equal(JSON.stringify(proposal), before);
});

test("equivalent submissions share a key isolated per scope", () => {
  const key = lessonDraft(scope, proposal)?.key;
  assert.ok(key);
  for (const same of [
    { ...proposal },
    { ...proposal, fix: "follow every continuation marker" },
    { ...proposal, check: "Reconciled  source and target counts " },
    { ...proposal, problem: "Read only the ﬁrst page" },
  ])
    assert.equal(lessonDraft(scope, same)?.key, key);
  // Field order is not part of identity.
  const reordered = Object.fromEntries(Object.entries(proposal).reverse());
  assert.equal(lessonDraft(scope, reordered)?.key, key);
  const keys = new Set([key]);
  for (const other of [
    { ...scope, project: "c".repeat(64) },
    { ...scope, tree: "c".repeat(64) },
    { ...scope, tree: scope.project },
    { ...scope, revision: "d".repeat(40) },
    { ...scope, revision: "b".repeat(64) },
    { ...scope, epoch: "8f1c2a3b-4d5e-4f60-8a71-b2c3d4e5f607" },
  ])
    keys.add(lessonDraft(other, proposal)?.key ?? "");
  for (const change of [
    { operation: "export" },
    { symptom: "duplicate-result" },
    { fix: "Request the remaining pages" },
  ])
    keys.add(lessonDraft(scope, { ...proposal, ...change })?.key ?? "");
  assert.equal(keys.size, 10);
  assert.ok(![...keys].includes(""));
});
