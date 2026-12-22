import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { readFileSync, readdirSync, symlinkSync } from "node:fs";
import { fixture } from "../../fixture.ts";
import { proofFixture } from "../lessons/proof.ts";
import { dashboard } from "../../../server/viewer/dashboard.ts";
import { setLearning } from "../../../server/projects/learning.ts";

function cli(request: unknown, home: string) {
  const json = execFileSync(
    process.execPath,
    ["--disable-warning=ExperimentalWarning", "server/cli.ts", "dashboard"],
    {
      input: JSON.stringify(request),
      encoding: "utf8",
      env: { HOME: home, PATH: process.env.PATH },
    },
  );
  return JSON.parse(json);
}

test("dashboard stdin and export return only aggregate results or a closed refusal", (t) => {
  const p = proofFixture(t);
  const bytes = () =>
    readdirSync(p.home)
      .sort()
      .map((name) => [name, readFileSync(join(p.home, name))]);
  const request = {
    action: "lessonChangesV1",
    source: p.home,
    checkout: p.repo.root,
  };
  const since = Date.now();
  const blank = bytes();
  const first = cli(request, p.root);
  assert.deepEqual(bytes(), blank);
  assert(
    Number.isSafeInteger(first.summary.sampledAt) &&
      first.summary.sampledAt >= since,
  );
  assert.deepEqual(first, {
    ok: true,
    summary: {
      sampledAt: first.summary.sampledAt,
      newReports: null,
      newChecks: null,
      disputedTotal: 0,
    },
  });
  assert.equal(p.submit(), "candidate");
  assert.equal(p.verify(), "verified");
  const before = bytes();
  const delta = { ...request, since };
  const reply = cli(delta, p.root);
  assert.deepEqual(bytes(), before);
  const sampledAt = reply.summary.sampledAt;
  assert(Number.isSafeInteger(sampledAt) && sampledAt >= since);
  assert.deepEqual(reply, {
    ok: true,
    summary: { sampledAt, newReports: 1, newChecks: 1, disputedTotal: 0 },
  });
  assert.deepEqual(dashboard(delta, sampledAt), reply);
  assert.deepEqual(bytes(), before);
  const alias = join(p.root, "alias");
  symlinkSync(p.root, alias);
  const invalid = [
    { source: "default" },
    { source: "relative" },
    { source: join(alias, "data") },
    { checkout: join(alias, "demo") },
    { checkout: "relative" },
    { stamp: "abc" },
    { revisionId: "abc" },
    { checkoutId: "abc" },
    { tree: p.repo.tree },
    { task: "demo" },
    { source: p.home + "/." },
    ...[null, "12", false, -1, 0.5, 8640000000000001].map((since) => ({
      since,
    })),
  ];
  const refused = { ok: false, state: "unavailable" };
  for (const patch of invalid)
    assert.deepEqual(dashboard({ ...request, ...patch }), refused);
  for (const since of [undefined, NaN, Infinity])
    assert.deepEqual(dashboard({ ...request, since }), refused);
  for (const field of ["action", "checkout", "source"] as const) {
    const own: Record<string, unknown> = { ...request };
    delete own[field];
    const inherited = Object.assign(Object.create(request), own);
    assert.deepEqual(dashboard(inherited, sampledAt), refused);
    assert.deepEqual(cli(inherited, p.root), refused);
  }
  const inheritedSince = Object.assign(Object.create({ since }), request);
  const baseline = cli(inheritedSince, p.root);
  assert.deepEqual(baseline, {
    ok: true,
    summary: {
      sampledAt: baseline.summary.sampledAt,
      newReports: null,
      newChecks: null,
      disputedTotal: 0,
    },
  });
  assert.deepEqual(
    dashboard(inheritedSince, baseline.summary.sampledAt),
    baseline,
  );
  assert.deepEqual(dashboard(request, baseline.summary.sampledAt), baseline);
  assert.deepEqual(cli({ ...request, stamp: "extra" }, p.root), refused);
  assert.deepEqual(bytes(), before);
  p.store((s) => setLearning(s, p.repo.project, false));
  const withdrawn = bytes();
  const off = { ok: false, state: "learning-unavailable" };
  assert.deepEqual(dashboard(delta), off);
  assert.deepEqual(cli(delta, p.root), off);
  assert.deepEqual(bytes(), withdrawn);
});
test("v1 and an unrelated Git project stay unreadable", (t) => {
  const p = fixture(t);
  const file = join(p.home, p.repo.project + ".sqlite");
  const before = readFileSync(file);
  const request = {
    action: "lessonChangesV1",
    source: p.home,
    checkout: p.repo.root,
  };
  assert.deepEqual(dashboard(request), { ok: false, state: "unsupported" });
  assert.equal(
    dashboard({ ...request, checkout: p.init("unrelated").root }).ok,
    false,
  );
  assert.deepEqual(readFileSync(file), before);
  assert.deepEqual(readdirSync(p.home), [p.repo.project + ".sqlite"]);
});
