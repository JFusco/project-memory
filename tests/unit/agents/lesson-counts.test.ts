import assert from "node:assert/strict";
import {
  copyFileSync,
  cpSync,
  readFileSync,
  renameSync,
  mkdirSync,
} from "node:fs";
import test, { type TestContext } from "node:test";
import { countOnMac } from "../../../server/agents/lesson-counts.ts";
import { reviewOnMac } from "../../../server/agents/mac-review.ts";
import { submitProposal } from "../../../server/lessons/inbox/submit.ts";
import { checkoutIdentity } from "../../../server/projects/checkout.ts";
import { setLearning } from "../../../server/projects/learning.ts";
import { access } from "../../../server/store/access.ts";
import { storeFile } from "../../../server/store/file.ts";
import { inboxFixture } from "../lessons/inbox/fixture.ts";

function pair(t: TestContext) {
  const f = inboxFixture(t);
  const locations = { checkout: f.repo.root, source: f.home };
  const request = { ...locations, action: "pinLessonCounts" };
  const pin = countOnMac(request);
  assert.ok(
    "checkoutId" in pin && pin.checkoutId && pin.storeId && pin.destinationId,
  );
  assert.deepEqual(Object.keys(pin).sort(), [
    "checkoutId",
    "destinationId",
    "storeId",
  ]);
  const count = { ...locations, ...pin, action: "countLessons" };
  return {
    ...f,
    request,
    count,
    file: storeFile(f.home, f.repo.project, false).file,
  };
}

test("counts follow the reviewed inbox across commits and expose only totals and a revision", async (t) => {
  const { repo, file, count, origin, host, raw, git, request } = pair(t);
  const expected = (pending: number | null, saved: number | null) => ({
    totals: { pending, saved },
    revisionId: checkoutIdentity(repo.root).revisionId,
  });
  assert.deepEqual(countOnMac(count), expected(null, null));
  assert.equal(submitProposal(origin, raw, host), "accepted");
  const before = readFileSync(file);
  assert.deepEqual(countOnMac(count), expected(1, 0));
  assert.deepEqual(readFileSync(file), before);
  git("-C", repo.root, "commit", "--allow-empty", "-qm", "Advance checkout");
  assert.deepEqual(countOnMac(count), expected(1, 0));
  const list = { ...request, action: "list", kind: "pending", page: 0 };
  const { data } = await reviewOnMac(list);
  assert.ok(data);
  const { checkoutId, revisionId, binding, value } = data;
  const { operation, symptom, problem, fix, check } = raw;
  await reviewOnMac(
    {
      ...list,
      action: "open",
      checkoutId,
      revisionId,
      binding,
      ref: value.items[0].ref,
    },
    () => ({ action: "save", operation, symptom, problem, fix, check }),
  );
  assert.deepEqual(countOnMac(count), expected(0, 1));
});

const unavailable = { state: "unavailable" };
test("count reads require exact pins and cannot create offers or renew learning", (t) => {
  const { request, count, repo, home } = pair(t);
  for (const key of ["checkoutId", "storeId", "destinationId"]) {
    assert.deepEqual(countOnMac({ ...count, [key]: undefined }), unavailable);
    assert.deepEqual(
      countOnMac({ ...count, [key]: "0".repeat(64) }),
      unavailable,
    );
  }
  for (const extra of [
    { action: "open" },
    { kind: "saved" },
    { ref: "x" },
    { choice: "save" },
    { source: "default" },
  ])
    assert.deepEqual(countOnMac({ ...count, ...extra }), unavailable);
  assert.deepEqual(
    countOnMac({ ...request, revisionId: "0".repeat(64) }),
    unavailable,
  );
  const learning = (on: boolean) =>
    access(home, repo.project, (s) => setLearning(s, repo.project, on));
  learning(false);
  assert.deepEqual(countOnMac(count), unavailable);
  assert.deepEqual(countOnMac(request), unavailable);
  learning(true);
  assert.deepEqual(countOnMac(count), unavailable);
  const renewed = countOnMac(request);
  assert.ok("destinationId" in renewed && renewed.destinationId);
  assert.notEqual(renewed.destinationId, count.destinationId);
});

test("a replacement database, directory or checkout cannot inherit consent at the same path", (t) => {
  const { count, home, file, repo } = pair(t);
  renameSync(file, file + ".old");
  copyFileSync(file + ".old", file);
  assert.deepEqual(countOnMac(count), unavailable);
  renameSync(file + ".old", file);
  const entry = "/" + file.slice(home.length + 1).split("/")[0];
  renameSync(home, home + ".old");
  mkdirSync(home, { mode: 0o700 });
  renameSync(home + ".old" + entry, home + entry);
  assert.deepEqual(countOnMac(count), unavailable);
  renameSync(home, home + ".new");
  renameSync(home + ".old", home);
  renameSync(home + ".new" + entry, home + entry);
  assert.ok("totals" in countOnMac(count));
  renameSync(repo.root, repo.root + ".old");
  cpSync(repo.root + ".old", repo.root, { recursive: true });
  assert.deepEqual(countOnMac(count), unavailable);
});
