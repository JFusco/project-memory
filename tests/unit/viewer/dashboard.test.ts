import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fixture } from "../../fixture.ts";
import { access } from "../../../server/store/access.ts";
import { localReview } from "../../../server/sessions/local-review.ts";
import { proposal } from "../../../server/sessions/proposal.ts";
import { dashboard } from "../../../server/viewer/dashboard.ts";
import type { catalog } from "../../../server/sessions/catalog.ts";
import { setup } from "../sessions/chat.ts";

test("manual save appears after refresh and requires a fresh selection", (t) => {
  const { repo, home, git } = fixture(t, false);
  const query = (action: string, extra: Record<string, unknown> = {}) =>
    dashboard({ action, source: home, checkout: repo.root, ...extra });
  const list = () => {
    const reply = query("catalog");
    assert(reply.data);
    const { stamp, value } = reply.data;
    const entries = value as ReturnType<typeof catalog>;
    assert.equal(entries.length, 1);
    assert.equal(entries[0].title, "Calendar review");
    assert(!JSON.stringify(reply).includes("Use local dates"));
    return { entries, index: 0, stamp };
  };
  function save(i: number | "new", next: string) {
    const review = localReview(home, repo, Date.now);
    try {
      const choice = review.select(i);
      choice.save(
        proposal(choice.label, {
          ...(i === "new" ? { title: "Calendar review" } : {}),
          decision: "Use local dates",
          next,
        }),
        () => true,
      );
    } finally {
      review.close();
    }
  }
  save("new", "Check holidays");
  const bytes = () => readFileSync(join(home, repo.project + ".sqlite"));
  const before = bytes();
  const first = list();
  assert.equal(
    (query("handoff", first).data?.value as { next: string }).next,
    "Check holidays",
  );
  assert.deepEqual(bytes(), before);
  save(0, "Check leap years");
  assert.deepEqual(query("handoff", first), {
    ok: false,
    state: "stale-selection",
  });
  const fresh = list();
  const detail = query("handoff", fresh);
  assert.match(JSON.stringify(detail), /Check leap years/);
  assert(!JSON.stringify(detail).includes("Check holidays"));
  assert(!JSON.stringify(query("records")).includes("Check leap years"));
  git("-C", repo.root, "commit", "--allow-empty", "-qm", "edit");
  assert.deepEqual(query("handoff", fresh), {
    ok: false,
    state: "checkout-changed",
  });
  const revised = list();
  access(home, repo.project, (s) =>
    s.db.exec("UPDATE handoff_selection SET checkpoint=NULL"),
  );
  assert.deepEqual(query("handoff", revised), {
    ok: false,
    state: "stale-selection",
  });
});

test("indistinguishable and partial offers never yield handoff text", (t) => {
  const { home, repo, seed, store } = setup(t);
  seed("Calendar");
  seed("Weather");
  store(({ db }) =>
    db.exec(
      "UPDATE handoff_titles SET title='Ｃalendar' WHERE title='Weather'",
    ),
  );
  const data = { checkout: repo.root, source: home };
  const reply = dashboard({ ...data, action: "catalog" });
  assert(reply.data);
  const { value: entries, stamp } = reply.data;
  assert.deepEqual(
    dashboard({ ...data, action: "handoff", entries, index: 0, stamp }),
    { ok: false, state: "incomplete" },
  );
  store(({ db }) => db.exec("DELETE FROM handoff_titles"));
  assert.deepEqual(dashboard({ ...data, action: "catalog" }), {
    ok: false,
    state: "incomplete",
  });
  store(({ db }) => {
    const add = db.prepare("INSERT INTO handoff_selection VALUES(?,?,?,1)");
    for (let i = 0; i < 19; i++) add.run(repo.tree, "handoff:" + i, "unknown");
  });
  assert.deepEqual(dashboard({ ...data, action: "catalog" }), {
    ok: false,
    state: "too-many",
  });
});

test("dashboard command refuses malformed, oversized and mutating requests without echoing inputs", (t) => {
  const { home, repo } = fixture(t);
  const file = join(home, repo.project + ".sqlite");
  const before = readFileSync(file);
  const data = { checkout: repo.root, source: home };
  const invoke = (input: string, extra?: string) => {
    const r = spawnSync(
      process.execPath,
      [
        "--disable-warning=ExperimentalWarning",
        "server/cli.ts",
        "dashboard",
        ...(extra ? [extra] : []),
      ],
      { input, encoding: "utf8" },
    );
    assert.equal(r.stderr, "");
    assert.equal(r.status, 0);
    return JSON.parse(r.stdout);
  };
  const valid = JSON.stringify({ ...data, action: "explorer" });
  assert.equal(invoke(valid).ok, true);
  const oversized = valid + " ".repeat(65537 - Buffer.byteLength(valid));
  assert.equal(Buffer.byteLength(oversized), 65537);
  for (const [input, extra] of [
    ["{"],
    [oversized],
    [JSON.stringify({ ...data, action: "disable" })],
    [JSON.stringify({ ...data, action: "explorer", details: "extra" })],
    [valid, "extra"],
  ]) {
    assert.deepEqual(invoke(input, extra), { ok: false, state: "unavailable" });
  }
  assert.deepEqual(readFileSync(file), before);
});
