import assert from "node:assert/strict";
import { test } from "node:test";
import { permission, setPermission } from "../../../server/projects/grants.ts";
import { setup } from "../sessions/chat.ts";

test("unresolved desktop labels cannot grant access and old rows remain revocable", (t) => {
  const p = setup(t);
  for (const agent of ["cursor", "grok-build"]) {
    p.allow(agent);
    const fixed = { ...p.repo, agent, provider: "fixture" };
    const stamp = p.store((s) => permission(s, fixed));
    assert.ok(stamp);
    for (const provider of [
      "auto",
      "AuTo-SmArT",
      "Router",
      "default",
      "unknown",
      "headless",
      "HeAdLeSs",
    ]) {
      const r = { ...p.repo, agent, provider };
      assert.throws(() => p.store((s) => setPermission(s, r, true)));
      p.store((s) => {
        const args = [r.tree, r.root, agent, provider];
        s.db
          .prepare("INSERT INTO handoff_grants VALUES(?,?,?,?,?)")
          .run(...args, "previous");
        assert.equal(permission(s, r), undefined);
        setPermission(s, r, false);
        assert.equal(
          s.db
            .prepare(
              "SELECT 1 FROM handoff_grants WHERE tree=? AND root=? AND agent=? AND provider=?",
            )
            .get(...args),
          undefined,
        );
        assert.equal(permission(s, fixed), stamp);
      });
    }
  }
});

test("a desktop routing label is not reserved for unrelated clients", (t) => {
  const p = setup(t);
  const r = { ...p.repo, agent: "grok", provider: "auto-smart" };
  p.store((s) => {
    setPermission(s, r, true);
    assert.ok(permission(s, r));
    setPermission(s, r, false);
    assert.equal(permission(s, r), undefined);
  });
});
