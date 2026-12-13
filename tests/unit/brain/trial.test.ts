import { trial } from "../../../server/brain/trial.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
test("even a successful paired comparison never turns on capture or integration", () => {
  const allowed = ["a".repeat(40) + ":" + "b".repeat(64)];
  const pairs = Array.from({ length: 20 }, (_, i) => {
    const id = String(i).padStart(64, "0");
    return {
      baseline: id,
      comparison: id,
      allowed,
      suggested: allowed,
      useful: allowed,
      ownerGain: i < 3,
      leak: false,
      authorityChanged: false,
      verdictChanged: false,
    };
  });
  const check = () => trial({ workflow: "plan-review", pairs });
  assert.equal(check().eligibleForReview, true);
  assert.equal(check().enabled, false);
  pairs[1].verdictChanged = true;
  assert.equal(check().eligibleForReview, false);
  pairs[1].comparison = pairs[0].comparison;
  assert.throws(check);
});
