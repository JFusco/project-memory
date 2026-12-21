import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const screens = ["components", "pages", "clients", "tasks"]
  .map((part) =>
    readFileSync("scripts/mac/dashboard/Web/" + part + ".js", "utf8"),
  )
  .join("\n");

function render(
  call: string,
  data: object,
  saved = "Approved",
  activity = "Collected",
) {
  const labels = { project: "Calendar", saved, activity };
  return String(runInNewContext(screens + "\n" + call, { labels, data }));
}

const activity = {
  value: [
    { agent: "codex", shared: true, total: 5, skipped: 2, latest: 1000 },
    { agent: "cursor", shared: false, total: 0, skipped: 3, latest: null },
  ],
};
const permissions = {
  value: [
    { agent: "codex", approved: 0 },
    { agent: "codex-desktop", approved: 2 },
  ],
};
test("connections show separate sources and exact grants but only one shared Codex observation", () => {
  const html = render("connections(data)", {
    permissions,
    clientActivity: activity,
  });
  assert.match(html, /Saved access from Approved/);
  assert.match(html, /Last activity from Collected/);
  assert.match(html, /Codex Desktop.*2 recipients/);
  assert.match(html, /Codex CLI.*No saved access/);
  assert.equal(html.match(/Codex · app unknown/g)?.length, 1);
  assert.match(html, /No events recorded/);
  assert.doesNotMatch(html, /Connected|Online/);
});
test("health shows counts even with no grants and leaves missing data unknown", () => {
  const call = "connections(data,true)";
  const html = render(call, {
    permissions: { state: "unsupported" },
    clientActivity: activity,
  });
  assert.match(html, /Not recorded by this store version/);
  assert.match(html, /<th scope="row">Codex<\/th><td>5<\/td><td>2<\/td>/);
  assert.match(html, /<th scope="row">Cursor<\/th><td>0<\/td><td>3<\/td>/);
  const unavailable = render(call, {
    permissions,
    clientActivity: { state: "busy" },
  });
  assert.match(unavailable, /Retry/);
  assert.match(unavailable, /Clients with saved access · Codex Desktop/);
  assert.doesNotMatch(unavailable, /No events recorded/);
});
test("saved details, titles and folder names render literally, and a refresh clears detail", () => {
  const catalog = { value: ["<svg>"] };
  const detail = {
    value: {
      savedAt: 1000,
      done: { decision: "<strong>Yes</strong>" },
      checked: { reported: "Pass & review" },
      blocked: { question: "<img>" },
      next: "<script>next()",
      warnings: ["worktree unknown"],
    },
  };
  const html = render("tasks(data,0)", { catalog, detail }, "<button>");
  assert.match(html, /&lt;strong&gt;Yes/);
  assert.match(html, /Pass &amp; review/);
  assert.match(html, /&lt;img&gt;/);
  assert.match(html, /&lt;button&gt;/);
  assert.doesNotMatch(html, /<script>|<img>|<strong>Yes/);
  const refreshed = render("tasks(data)", { catalog });
  assert.match(refreshed, /&lt;svg&gt;/);
  assert.doesNotMatch(refreshed, /next\(\)|Yes/);
});
