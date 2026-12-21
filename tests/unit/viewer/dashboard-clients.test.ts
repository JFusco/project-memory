import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { dashboard } from "../../../server/viewer/dashboard.ts";
import { permission, setPermission } from "../../../server/projects/grants.ts";
import { identity } from "../../../server/projects/identity.ts";
import type { clientActivity } from "../../../server/retrieval/client-activity.ts";
import type { permissionSummary } from "../../../server/projects/grants.ts";

test("client access counts are scoped to this checkout and never expose provider or grant identifiers", (t) => {
  const { repo, home, root, git } = fixture(t);
  const ask = () =>
    dashboard({ source: home, checkout: repo.root, action: "permissions" });
  assert.equal(ask().state, "unsupported");
  git("-C", repo.root, "worktree", "add", "--detach", join(root, "sibling"));
  const sibling = identity(join(root, "sibling"));
  const one = { ...repo, agent: "codex-desktop", provider: "fixture-app" };
  const stamp = access(home, repo.project, (s) => {
    setPermission(s, one, true);
    setPermission(s, { ...one, provider: "fixture-extra" }, true);
    setPermission(s, { ...one, ...sibling, agent: "codex" }, true);
    return permission(s, one)!;
  });
  const grants = () =>
    ask().data?.value as ReturnType<typeof permissionSummary>;
  assert.equal(grants().length, 6);
  assert.deepEqual(
    grants().filter((r) => r.approved),
    [{ agent: "codex-desktop", approved: 2 }],
  );
  assert(!JSON.stringify(ask()).includes("fixture"));
  assert(!JSON.stringify(ask()).includes(stamp));
  access(home, repo.project, (s) => setPermission(s, one, false));
  assert.deepEqual(
    grants().filter((r) => r.approved),
    [{ agent: "codex-desktop", approved: 1 }],
  );
  assert(
    !dashboard({
      action: "permissions",
      checkout: repo.root,
      source: "default",
    }).ok,
  );
});

test("client activity reports retained observations separately from permissions, checkpoints and live status", (t) => {
  const { repo, home, git, root, start, run, key } = fixture(t);
  const id = start("dashboard", "codex", "writer");
  const second = start("layout", "cursor", "editor");
  const event = {
    mode: "interactive",
    kind: "prompt",
    prompt: "test dashboard",
    eventId: "once",
  };
  run("observe", { ...event, native: "writer", agent: "codex" }, id);
  run(
    "observe",
    { ...event, native: "editor", agent: "cursor", prompt: "" },
    second,
  );
  run("observe", { ...event, agent: "claude", native: "first" });
  run("checkpoint", { next: "Check the tests" });
  git("-C", repo.root, "worktree", "add", "--detach", join(root, "sibling"));
  const other = identity(join(root, "sibling"));
  run(
    "observe",
    { ...event, agent: "claude", native: "other" },
    start("sibling", "claude", "other", other),
    other,
  );
  access(home, repo.project, (s) => {
    s.db
      .prepare("UPDATE records SET created=1 WHERE session=? AND kind='prompt'")
      .run(key);
    s.db
      .prepare(
        "INSERT INTO sessions(id,tree,root,task,agent,native,active,skipped) VALUES('live-private',?,?,'mobile','claude','example',1,4)",
      )
      .run(repo.tree, repo.root);
    s.db
      .prepare(
        "INSERT INTO records(id,session,kind,created) VALUES('other','live-private','prompt',?)",
      )
      .run(s.now);
  });
  const data = dashboard({
    action: "clientActivity",
    checkout: repo.root,
    source: home,
  });
  const rows = data.data?.value as ReturnType<typeof clientActivity>;
  assert.equal(rows.length, 5);
  assert.deepEqual(
    rows.filter((r) => r.total).map((r) => [r.agent, r.shared, r.total]),
    [["codex", true, 1]],
  );
  assert.deepEqual(
    rows.filter((r) => r.skipped).map((r) => [r.agent, r.skipped]),
    [["cursor", 1]],
  );
  assert.equal(rows.find((r) => r.agent === "claude")?.latest, null);
  assert(!JSON.stringify(data).includes(id));
  assert(!JSON.stringify(data).includes(repo.root));
});
