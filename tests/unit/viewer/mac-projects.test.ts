import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const source = ["components", "pages", "clients", "projects", "matrix"]
  .map((name) =>
    readFileSync("scripts/mac/dashboard/Web/" + name + ".js", "utf8"),
  )
  .join("\n");
const now = Date.UTC(2026, 10, 4, 15);
function view(
  value: object[],
  clientView = false,
  groupedView = false,
  automatic: object[] = [],
  incomplete = false,
) {
  return String(
    runInNewContext(
      source +
        "\nbyClient=groupedView; comparison({projects:{value,automatic,incomplete},asOf:now},clientView)",
      {
        value,
        automatic,
        incomplete,
        clientView,
        groupedView,
        now,
        labels: {},
      },
    ),
  );
}
test("overview is read only, escapes project names and separates skipped and missing events", () => {
  const value = {
    totals: {
      prompt: 1250000,
      tool: 8000,
      stop: 1023,
      checkpoint: 7,
      total: 1259030,
    },
    skipped: 18430,
  };
  const html = view([
    { name: "<repo>", value },
    { name: "<repo>", state: "missing" },
    { name: "Moved", state: "checkout-changed" },
  ]);
  assert.match(html, /&lt;repo&gt; · 1/);
  assert.match(html, /&lt;repo&gt; · 2/);
  assert.match(html, /Choose activity folder/);
  assert.match(html, /Folder changed/);
  assert.match(html, /data-action="overview-value-0"/);
  assert.match(html, /data-action="overview-value-1"/);
  assert.match(html, /1,250,000.*8,000.*1,023.*7.*1,259,030.*18,430/s);
  assert.doesNotMatch(
    html.split("<tbody>")[1].split("<\/tbody>")[0],
    /data-action="(?:project|saved|pair-)|input|<repo>|NaN/,
  );
  assert.match(
    view([
      {
        name: "Empty",
        value: {
          totals: { prompt: 0, tool: 0, stop: 0, checkpoint: 0, total: 0 },
          skipped: 7,
        },
      },
    ]),
    /No events/,
  );
});
test("quiet starts at 24 hours per checkout, with an exact time for focus and combined Codex activity", () => {
  const rows = [
    {
      name: "Older",
      value: [{ agent: "codex", total: 1543223, latest: now - 86400000 }],
    },
    {
      name: "Recent",
      value: [
        { agent: "codex", total: 101, latest: now - 86399999 },
        { agent: "cursor", total: 0, latest: null },
      ],
    },
    { name: "Offline", state: "busy" },
  ];
  for (const grouped of [false, true]) {
    const html = view(rows, true, grouped);
    assert.match(html, /1 quiet for 24h\+/);
    assert.match(html, /CLI \+ Desktop/);
    assert.doesNotMatch(html, /Connected|Online/);
    assert.match(html, /1,543,324/);
    assert.match(
      html,
      /tabindex="0" class="quiet" datetime="2026-11-03T15:00:00.000Z"/,
    );
    assert.match(html, /23h ago/);
    assert.match(html, /Older/);
    assert.match(html, /Recent/);
    assert.equal(html.match(/<time /g)?.length, 2);
  }
  assert.match(view(rows, true), /Busy/);
  assert.match(view(rows, true), /class="zero">0/);
  assert.match(
    view([{ name: "None", state: "missing" }], true, true),
    /Unavailable/,
  );
  assert.match(view([], true), /No capture-enabled projects/);
});

test("automatic activity stays visible alongside custom folders and partial results", () => {
  const auto = [
    { name: "Atlas", value: [{ agent: "codex", total: 45, latest: now }] },
  ];
  const html = view(
    [{ name: "Calendar", value: [{ agent: "codex", total: 8, latest: now }] }],
    true,
    false,
    auto,
  );
  assert.match(
    html,
    /1 project with capture enabled.*Atlas.*Custom folders.*Selected checkouts only.*Calendar/s,
  );
  assert.equal(html.match(/By client/g)?.length, 1);
  const partial = view([], true, false, auto, true);
  assert.match(partial, /may be incomplete.*Atlas/s);
  assert.doesNotMatch(
    view([], false, false, [], true),
    /No capture-enabled projects/,
  );
});

test("by client lists each observation permanently under its client while by project retains the matrix", () => {
  const activity = [
    { name: "Zinc", value: [{ agent: "codex", total: 10, latest: now }] },
    {
      name: "Atlas",
      value: [
        { agent: "codex", total: 8, latest: now },
        { agent: "cursor", total: 0, latest: null },
      ],
    },
  ];
  const grouped = view([], true, true, activity);
  assert.equal(grouped.match(/class="client-total"/g)?.length, 5);
  assert.equal(grouped.match(/<tbody>/g)?.length, 5);
  assert.equal(grouped.match(/scope="rowgroup"/g)?.length, 5);
  assert.equal(grouped.match(/class="client-project/g)?.length, 2);
  assert.match(
    grouped,
    /Codex.*18.*overview-automatic-1.*Atlas.*overview-automatic-0.*Zinc/s,
  );
  assert.doesNotMatch(
    grouped,
    /aria-expanded|<details|class="pairs"|Collapse all|Expand all/,
  );
  const matrix = view([], true, false, activity);
  assert.match(
    matrix,
    /Project.*Claude Code.*Codex.*CLI \+ Desktop.*Cursor.*Grok CLI.*Grok Build.*On file/s,
  );
  assert.doesNotMatch(matrix, /client-total|client-project/);
});
