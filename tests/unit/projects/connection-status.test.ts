import assert from "node:assert/strict";
import test from "node:test";
import { connectionStatus } from "../../../server/projects/connection-status.ts";

const target = {
  route: "codex",
  checkoutId: "checkout-one",
  build: "current",
};
const approved = {
  ...target,
  registration: true,
  grant: { ...target, stamp: "approval-one" },
  reachable: true,
  delivery: [],
} as const;
const receipt = {
  ...target,
  kind: "received",
  stamp: "approval-one",
} as const;

test("a configured and approved reachable client has no implied delivery", () => {
  assert.deepEqual(connectionStatus(approved), {
    registration: "configured",
    authority: "approved",
    reachability: "reachable",
    delivery: "unconfirmed",
  });
});

test("a changed build needs renewal and cannot reuse old delivery", () => {
  assert.deepEqual(
    connectionStatus({ ...approved, build: "changed", delivery: [receipt] }),
    {
      registration: "configured",
      authority: "renew",
      reachability: "reachable",
      delivery: "unconfirmed",
    },
  );
});

test("only an observation bound to this checkout, sender and grant counts", () => {
  const delivery = [
    { ...receipt, checkoutId: "neighbor" },
    { ...receipt, route: "codex-desktop" },
    { ...receipt, build: "previous" },
    { ...receipt, stamp: "previous" },
    { ...receipt, kind: "shared" as const },
    { ...receipt, kind: "sample" as const },
  ];
  assert.equal(
    connectionStatus({ ...approved, delivery }).delivery,
    "unconfirmed",
  );
  assert.deepEqual(
    connectionStatus({
      ...approved,
      reachable: false,
      delivery: [...delivery, receipt],
    }),
    {
      registration: "configured",
      authority: "approved",
      reachability: "unreachable",
      delivery: "confirmed",
    },
  );
});

test("unavailable evidence differs from an observed absence", () => {
  assert.deepEqual(connectionStatus(target), {
    registration: "unknown",
    authority: "unknown",
    reachability: "unknown",
    delivery: "unknown",
  });
  assert.deepEqual(
    connectionStatus({
      ...target,
      registration: false,
      grant: null,
      delivery: [],
    }),
    {
      registration: "absent",
      authority: "unapproved",
      reachability: "unknown",
      delivery: "unconfirmed",
    },
  );
  assert.deepEqual(connectionStatus({ ...approved, delivery: undefined }), {
    registration: "configured",
    authority: "approved",
    reachability: "reachable",
    delivery: "unknown",
  });
  assert.deepEqual(
    connectionStatus({ ...approved, build: undefined, delivery: [receipt] }),
    {
      registration: "configured",
      authority: "unknown",
      reachability: "reachable",
      delivery: "unknown",
    },
  );
});

test("a grant from another checkout or client cannot confer approval", () => {
  for (const grant of [
    { ...approved.grant, checkoutId: "neighbor" },
    { ...approved.grant, route: "claude" },
  ]) {
    const result = connectionStatus({
      ...approved,
      grant,
      delivery: [receipt],
    });
    assert.equal(result.authority, "unapproved");
    assert.equal(result.delivery, "unconfirmed");
  }
});

test("a successful empty lookup is conclusive even if approval is unknown", () => {
  for (const evidence of [
    { ...approved, grant: undefined },
    { ...approved, build: undefined },
  ]) {
    assert.deepEqual(connectionStatus(evidence), {
      registration: "configured",
      authority: "unknown",
      reachability: "reachable",
      delivery: "unconfirmed",
    });
  }
});
