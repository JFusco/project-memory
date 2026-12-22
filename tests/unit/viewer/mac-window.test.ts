import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setImmediate as settle } from "node:timers/promises";
import { runInNewContext } from "node:vm";

const web = "scripts/mac/dashboard/Web/";
const screens = "components pages clients tasks activity timeline"
  .split(" ")
  .map((part) => readFileSync(web + part + ".js", "utf8"))
  .join("\n");
function render(call: string, data: object, saved = "Approved") {
  const labels = { project: "Calendar", saved, activity: "Collected" };
  return String(runInNewContext(screens + "\n" + call, { labels, data }));
}
const rows = (...value: object[]) => ({ value });
const sources = {
  clientActivity: rows(
    { agent: "codex", shared: true, total: 5, skipped: 2, latest: 1000 },
    { agent: "cursor", shared: false, total: 0, skipped: 3, latest: null },
  ),
  permissions: rows(
    { agent: "codex", approved: 0 },
    { agent: "codex-desktop", approved: 2 },
  ),
};
test("connections show separate sources and exact grants but only one shared Codex observation", () => {
  const html = render("connections(data)", sources);
  assert.match(html, /Saved access from Approved/);
  assert.match(html, /Last activity from Collected/);
  assert.match(html, /Codex Desktop.*2 recipients/);
  assert.match(html, /Codex CLI.*No saved access/);
  assert.equal(html.match(/Codex · app unknown/g)?.length, 1);
  assert.match(html, /No events recorded/);
  assert.doesNotMatch(html, /Connected|Online/);
});
test("health shows counts even with no grants and leaves missing data unknown", () => {
  const health = (changes: object) =>
    render("connections(data,true)", { ...sources, ...changes });
  const html = health({ permissions: { state: "unsupported" } });
  assert.match(html, /Not recorded by this store version/);
  assert.match(html, /<th scope="row">Codex<\/th><td>5<\/td><td>2<\/td>/);
  assert.match(html, /<th scope="row">Cursor<\/th><td>0<\/td><td>3<\/td>/);
  const unavailable = health({ clientActivity: { state: "busy" } });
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
test("skip-only days remain visible and never count as saved prompts", () => {
  const day = {
    day: "2026-12-21",
    collector: 2,
    outcome: "privacy",
    band: "to8k",
    total: 3,
  };
  const html = render("daily(data)", rows(day));
  assert.match(html, /Skipped · Private content/);
  assert.match(html, /2,001–8,000/);
  assert.doesNotMatch(html, /Prompts saved/);
});
test("daily counts and project facts distinguish empty and unsupported stores", () => {
  for (const [call, flag, empty] of [
    ["daily(data)", "daily", /No counts for this period/],
    ["facts(data)", "baseline", /No approved facts/],
  ] as const) {
    const show = (data: object) => render(call, data);
    const unsupported = /Not recorded by this store version/;
    const html = show({ value: [], available: { [flag]: false } });
    assert.match(html, unsupported);
    assert.doesNotMatch(html, empty);
    assert.match(show({ value: [], available: { [flag]: true } }), empty);
    assert.match(show({ state: "unsupported" }), unsupported);
    assert.match(show({ state: "unavailable" }), />Refresh</);
    assert.match(show({ state: "busy" }), /The folder is busy.*>Retry</);
  }
});
test("activity pages clear unavailable details and offer a way back when results shrink", () => {
  const data = { value: { items: [], more: false } };
  const later = render("activity.offset=25; timeline(data)", data);
  assert.match(later, /First page/);
  const stale = render("timeline(data,{state:'stale-selection'})", data);
  assert.match(stale, /Back to timeline/);
  assert.doesNotMatch(stale, /Revision/);
  const fact = {
    section: "state",
    current: false,
    reason: "changed",
    source: "README.md",
    revision: "abcdef",
    text: "Outdated content",
  };
  const hidden = render("facts(data)", rows(fact));
  assert.match(hidden, /Source changed/);
  assert.doesNotMatch(hidden, /Outdated content/);
});
test("a shared task keeps all clients and escapes titles and topic previews", () => {
  const item = {
    worktree: "<work>",
    tree: "tree",
    task: "focus",
    topics: "<action>",
    records: 3,
    treeTotal: 6,
  };
  const html = render("explore(data)", {
    available: { reasons: true },
    value: {
      links: ["codex", "cursor"].map((agent) => ({ ...item, agent })),
      skipped: 2,
      skipReasons: { privacy: 2 },
      more: true,
    },
  });
  assert.equal(html.match(/class="membership"/g)?.length, 1);
  assert.match(html, /Codex.*Cursor/);
  assert.match(html, /&lt;action&gt;/);
  assert.match(html, /&lt;work&gt;/);
  assert.match(html, /Next/);
});
function interact(scenario: string) {
  return runInNewContext(
    `${screens}
const nodes = {}, listeners = {};
const node = id => nodes[id] ??= { id, parentElement: {}, value: "", textContent: "",
  setAttribute(k, v) { this[k] = v; }, removeAttribute(k) { delete this[k]; },
  replaceChildren() { this.innerHTML = ""; },
  querySelectorAll: () => [], querySelector: () => null };
const document = { getElementById: node, querySelector: node,
  addEventListener(type, listener) { (listeners[type] ??= []).push(listener); } };
async function dispatch(type, target, extra = {}) {
  const start = calls.length;
  for (const listen of listeners[type]) listen({ target, ...extra });
  await settle();
  return calls.slice(start);
}
function click(action) {
  assert.ok(screenRoot.innerHTML.includes('data-action="' + action + '"'), action);
  return dispatch("click", { closest: () => ({ dataset: { action } }) });
}
const takePosition = () => null, showMotion = () => {}, stopMotion = () => {};
const oldRecord = { kind: "checkpoint", agent: "codex", task: "focus", worktree: "Calendar",
  created: 1000, revision: "abcdef", details: { summary: "Old preview", decision: "Old detail" } };
const late = Promise.withResolvers();
const session = { labels: { project: "Calendar", activity: "Collected" }, generation: 1 };
const replies = { view: session, refresh: { ...session, generation: 2 },
  explorer: { state: "unavailable" }, record: late.promise,
  records: { value: { items: [oldRecord], more: false } } };
const calls = [];
const postMessage = input => { calls.push(input); return replies[input.action]; };
const window = { webkit: { messageHandlers: { dashboard: { postMessage } } } };
${readFileSync(web + "filters.js", "utf8")}
${readFileSync(web + "navigation.js", "utf8")}
(async () => { ${scenario} })()
`,
    { assert, settle },
  );
}
test("refresh discards a delayed record reply", async () => {
  await interact(`
  page = 5;
  activity.tab = 1;
  await visit("view", 5);
  assert.match(screenRoot.innerHTML, /Old preview/);
  const pending = visit("record", 5, 0);
  assert.deepEqual(calls.at(-1), { action: "record", generation: 1, index: 0 });
  replies.records = { value: { items: [], more: false } };
  await visit("refresh", 5);
  const fresh = snapshot, html = screenRoot.innerHTML;
  assert.match(html, /No matching events/);
  late.resolve({ value: oldRecord });
  await pending;
  assert.equal(snapshot, fresh);
  assert.equal(screenRoot.innerHTML, html);
  `);
});

const scopedTimeline = `
  const tree = "a".repeat(64), task = "focus", agent = "claude";
  const worktree = "<work>", filter = { tree, task, agent };
  const item = { ...oldRecord, id: "one", agent, worktree };
  replies.explorer = { available: { reasons: true }, value: {
    totals: { prompt: 0, tool: 0, stop: 0, checkpoint: 52 }, skipped: 0, skipReasons: {},
    links: ["codex", agent].map(agent => ({ tree, task, agent, worktree, records: 26, treeTotal: 52 }))
  } };
  replies.records = { value: { items: [item], more: true } };
  replies.record = { value: item };
  replies.daily = { value: [] };
  const checkRecords = (sent, fields = {}) =>
    assert.deepEqual(sent.filter(m => m.action === "records"),
      [{ action: "records", generation: 1, offset: 0, filter, ...fields }]);
  await visit("view", 5);
  assert.match(screenRoot.innerHTML, /data-action="scope-agent-1">Claude Code/);
  checkRecords(await click("scope-agent-1"));
  const words = $("words"), kind = $("kind"), hint = $("search-hint");
`;

test("a client badge scopes paging and Back while Daily counts all clients for the task", async () => {
  await interact(String.raw`${scopedTimeline}
  const scope = '&lt;work&gt; / Focus / Claude Code';
  assert.ok(screenRoot.innerHTML.includes('<div class="scope">' + scope));
  words.value = "preview";
  kind.value = "checkpoint";
  const applied = { query: "preview", kind: "checkpoint" };
  checkRecords(await click("find"), applied);
  const second = { ...applied, offset: 25 };
  checkRecords(await click("records-next"), second);
  assert.deepEqual(await click("record-0"), [{ action: "record", generation: 1, index: 0 }]);
  assert.match(screenRoot.innerHTML, /Old detail/);
  assert.match(screenRoot.innerHTML, /data-action="pane-1">Back to timeline/);
  checkRecords(await click("pane-1"), second);
  assert.ok(screenRoot.innerHTML.includes(scope));
  assert.match(screenRoot.innerHTML, /Old preview/);
  assert.match(screenRoot.innerHTML, /data-action="pane-2">Daily counts/);
  const sent = await click("pane-2");
  assert.deepEqual(sent.filter(m => m.action === "daily"), [{ action: "daily", generation: 1, tree, task }]);
  assert.match(screenRoot.innerHTML, /&lt;work&gt; \/ Focus · All clients · Last 30 local days/);
  assert.doesNotMatch(screenRoot.innerHTML, /Claude Code|<work>/);
  `);
});

test("invalid search keeps the scoped results, draft and applied event type until editing or clearing", async () => {
  await interact(String.raw`${scopedTimeline}
  const enter = (isComposing = false) => dispatch("keydown", words, { key: "Enter", isComposing });
  const noHint = () => {
    assert.equal(words["aria-invalid"], undefined);
    assert.equal(hint.textContent, "");
  };
  kind.value = "checkpoint";
  words.value = "  éclair ";
  const applied = { query: "éclair", kind: "checkpoint" };
  checkRecords(await dispatch("change", kind), applied);
  checkRecords(await click("records-next"), { ...applied, offset: 25 });
  const html = screenRoot.innerHTML, current = snapshot, prior = JSON.stringify(activity), id = epoch;
  assert.match(html, /Old preview/);
  const input = html.match(/<input[^>]*id="words"[^>]*>/)[0];
  assert.match(input, /aria-describedby="search-hint"/);
  assert.match(input, /maxlength="120"/);
  assert.match(html, /id="search-hint"[^>]*role="status"><\/p>/);
  for (const [draft, submit] of [
    ["!!!", () => click("find")], ["...", () => enter()],
    ["---", () => { kind.value = "tool"; return dispatch("change", kind); }],
    ["🗓️", () => click("find")],
  ]) {
    words.value = draft;
    assert.deepEqual(await dispatch("input", words), []);
    noHint();
    assert.deepEqual(await submit(), []);
    assert.equal(epoch, id);
    assert.equal(snapshot, current);
    assert.equal(screenRoot.innerHTML, html);
    assert.equal(JSON.stringify(activity), prior);
    assert.equal(words.value, draft);
    assert.equal(kind.value, "checkpoint");
    assert.equal(words["aria-invalid"], "true");
    assert.equal(hint.textContent, "Enter at least one letter or number.");
  }
  words.value = "日";
  await dispatch("input", words);
  noHint();
  assert.deepEqual(await enter(true), []);
  assert.equal(epoch, id);
  checkRecords(await enter(), { query: "日", kind: "checkpoint" });
  await click("records-next");
  words.value = "Ⅳ";
  checkRecords(await click("find"), { query: "Ⅳ", kind: "checkpoint" });
  words.value = "   ";
  checkRecords(await enter(), { kind: "checkpoint" });
  words.value = "???";
  assert.deepEqual(await click("find"), []);
  assert.equal(words["aria-invalid"], "true");
  checkRecords(await click("clear"), { filter: {} });
  noHint();
  `);
});
