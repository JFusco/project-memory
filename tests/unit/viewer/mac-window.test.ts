import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setImmediate as settle } from "node:timers/promises";
import { runInNewContext } from "node:vm";

const web = "scripts/mac/dashboard/Web/";
const screens =
  "components pages clients connection-diagnostics tasks activity timeline projects matrix"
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
function diagnostic(
  route: string,
  authority: string,
  delivery: string,
  pending: string,
) {
  return {
    route,
    registration: "unknown",
    reachability: "unknown",
    authority,
    delivery,
    pending,
  };
}
const lessonConnections = rows(
  diagnostic("claude", "approved", "unconfirmed", "present"),
  diagnostic("codex", "renew", "unconfirmed", "none"),
  diagnostic("grok", "unapproved", "unconfirmed", "none"),
  diagnostic("codex-desktop", "unknown", "unknown", "unknown"),
);
test("connections show separate sources and exact grants but only one shared Codex observation", () => {
  const html = render("connections(data)", sources);
  assert.match(html, /Saved access from Approved/);
  assert.match(html, /Last activity from Collected/);
  assert.match(html, /Codex Desktop.*2 recipients/);
  assert.match(html, /Codex CLI.*No saved access/);
  assert.equal(html.match(/<th scope="row">Codex<\/th>/g)?.length, 1);
  assert.doesNotMatch(html, /rowspan/);
  assert.equal(html.split("<details")[0].match(/<th scope="row">/g)?.length, 6);
  assert.match(html, /No events recorded/);
  assert.doesNotMatch(html, /Connected|Online/);
});
test("lesson connections keep shared activity, saved access and draft presence separate from live delivery", () => {
  const html = render("connections(data)", {
    ...sources,
    connectionDiagnostics: lessonConnections,
  });
  const panel = html
    .split("<h2>Lesson connections</h2>")[1]
    ?.split("</section>")[0];
  assert.ok(panel);
  assert.match(panel, /Registration unknown/);
  assert.match(panel, /Reachability unknown/);
  const clients = panel.split("<h3>").slice(1);
  assert.equal(clients.length, 5);
  function line(name: string) {
    const item = clients.find((entry) => entry.startsWith(name + "</h3>"));
    assert.ok(item, name);
    return item;
  }
  assert.match(
    line("Claude Code"),
    /Delivery unconfirmed.*Draft present.*Approved/,
  );
  assert.match(
    line("Codex CLI"),
    /Delivery unconfirmed.*No pending draft.*Renew approval/,
  );
  assert.match(
    line("Grok CLI"),
    /Delivery unconfirmed.*No pending draft.*Not approved/,
  );
  assert.match(
    line("Codex Desktop"),
    /Delivery unknown.*Draft status unknown.*Approval unknown/,
  );
  assert.match(line("Claude Code"), /Lessons → For review/);
  assert.match(line("Codex CLI"), /Renew updated client/);
  assert.match(line("Grok CLI"), /Allow suggestions/);
  assert.match(line("Codex Desktop"), /Lesson Sources.*Refresh/);
  assert.match(line("Claude Desktop"), /Shared Claude settings.*Not qualified/);
  assert.doesNotMatch(
    line("Claude Desktop"),
    /Approved|Draft present|Delivery unconfirmed/,
  );
  assert.doesNotMatch(
    panel,
    /Connected|Online|Delivery confirmed|2 recipients|No saved access/,
  );
});
test("empty inboxes point to the correct tools without claiming delivery", () => {
  const connectionDiagnostics = rows(
    ...["claude", "codex", "grok", "codex-desktop"].map((route) =>
      diagnostic(route, "approved", "unconfirmed", "none"),
    ),
  );
  const html = render("connections(data)", {
    permissions: sources.permissions,
    clientActivity: { state: "missing" },
    connectionDiagnostics,
  });
  assert.equal(html.match(/Delivery unconfirmed/g)?.length, 4);
  assert.equal(html.match(/No pending draft/g)?.length, 4);
  assert.equal(html.match(/suggest_lesson/g)?.length, 3);
  assert.match(html, /<h3>Codex Desktop<\/h3>.*?prepare_lesson/);
  assert.doesNotMatch(
    html,
    /Lesson connections unavailable|Delivery confirmed/,
  );
});
test("sample success and malformed diagnostics cannot supply live evidence", () => {
  const [claude, ...others] = lessonConnections.value;
  for (const connectionDiagnostics of [
    { ...lessonConnections, sample: "success" },
    rows({ ...claude, delivery: "confirmed" }, ...others),
    rows({ ...claude, text: "Private draft" }, ...others),
    rows(...others),
    rows({ ...claude, route: "claude-desktop" }, ...others),
  ]) {
    const html = render("connections(data)", {
      ...sources,
      connectionDiagnostics,
    });
    assert.match(html, /Lesson connections unavailable/);
    assert.doesNotMatch(
      html,
      /Private draft|Delivery confirmed|Draft present|No pending draft/,
    );
  }
});
test("setup appears once and folder labels do not echo the default heading", () => {
  const screen = (call: string, saved: string, activity = "") =>
    String(
      runInNewContext(screens + "\n" + call, {
        labels: { project: "Calendar", saved, activity },
      }),
    );
  const missing = screen("dashboard({})", "Saved Tasks");
  assert.equal(missing.match(/data-action="3"/g)?.length, 1);
  assert.match(missing, /Choose an activity folder/);
  for (const saved of ["Saved tasks", "Saved Tasks", "SAVED TASKS"]) {
    const settings = screen("setup()", saved);
    assert.match(settings, /<h3>Saved tasks<\/h3><p>Selected<\/p>/);
    const tasks = screen("tasks({catalog:{value:[]}})", saved);
    assert.equal(tasks.match(/Saved tasks/gi)?.length, 1);
    assert.match(tasks, /lesson-reports/);
    assert.doesNotMatch(tasks, /data-action="3"/);
  }
  const named = screen("setup()", "Team <drafts>", "Recorded events");
  assert.match(named, /Team &lt;drafts&gt;/);
  assert.match(named, /Recorded events/);
});
test("health shows counts even with no grants and leaves missing data unknown", () => {
  const health = (changes: object) =>
    render("connections(data)", { ...sources, ...changes });
  const html = health({ permissions: { state: "unsupported" } });
  assert.match(html, /Not recorded by this store version/);
  assert.match(html, /<th scope="row">Codex<\/th><td>5<\/td><td>2<\/td>/);
  assert.match(html, /<th scope="row">Cursor<\/th><td>0<\/td><td>3<\/td>/);
  const unavailable = health({ clientActivity: { state: "busy" } });
  assert.match(unavailable, /Retry/);
  assert.match(unavailable, /Codex Desktop.*2 recipients/);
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
function interact(t: TestContext, scenario: string) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  return runInNewContext(
    `${screens}
const nodes = {}, listeners = {};
const node = id => nodes[id] ??= { id, parentElement: {}, value: "", textContent: "",
  setAttribute(k, v) { this[k] = v; }, removeAttribute(k) { delete this[k]; },
  replaceChildren() { this.innerHTML = ""; },
  hasAttribute(k){return this[k] !== undefined;},
  contains: button => !button.detached, querySelectorAll: () => [], querySelector: () => null };

const document = { getElementById: node, querySelector: node,

  addEventListener(type, listener) { (listeners[type] ??= []).push(listener); } };
const writes = [], alarms = [];
function setTimeout(callback, ms) {
  alarms.push(callback);
  return schedule(callback, ms);
}
function watch(id, key, value) {
  Object.defineProperty(node(id), key, {
    get() { return value; },
    set(next) { value = next; if (next === false || next.startsWith?.("Loading")) writes.push([id,next]); }
  });
}
watch("loading","hidden",true);
watch("loading-label","textContent","");
watch("privacy","textContent","Read only");
function checkScreen(busy, caption = "", status = caption || "Read only") {
  assert.equal(screenRoot["aria-busy"], busy ? "true" : undefined);
  assert.equal($("loading").hidden, !caption);
  assert.equal($("loading-label").textContent, caption);
  assert.equal($("privacy").textContent, status);
}
function delayed(caption, prior = "Read only") {
  tick(179);
  checkScreen(true, "", prior);
  tick(1);
  checkScreen(true, caption);
}
async function dispatch(type, target, extra = {}) {
  const start = calls.length;
  for (const listen of listeners[type]) listen({ target, ...extra });
  await settle();
  return calls.slice(start);
}
function click(action, container = screenRoot) {
  assert.ok(container.innerHTML.includes('data-action="' + action + '"'), action);
  return dispatch("click", { closest: () => ({ dataset: { action }, classList: {contains:()=>false} }) });
}
const takePosition = () => null, showMotion = () => {}, stopMotion = () => {};
const oldRecord = { kind: "checkpoint", agent: "codex", task: "focus", worktree: "Calendar",
  created: 1000, revision: "abcdef", details: { summary: "Old preview", decision: "Old detail" } };
const late = Promise.withResolvers();
const session = { labels: { project: "Calendar", activity: "Collected" }, generation: 1 };
const replies = { projectTotals:{value:[]},projectClients:{value:[]},view: session, refresh: { ...session, generation: 2 },
  clientActivity: {value:[]}, explorer: { state: "unavailable" }, record: late.promise,
  records: { value: { items: [oldRecord], more: false } } };
function hold(action) {
  const reply = Promise.withResolvers();
  replies[action] = reply.promise;
  return reply;
}
const calls = [];
const postMessage = input => { calls.push(input); return replies[input.action]; };
const window = { webkit: { messageHandlers: { dashboard: { postMessage } } } };
${readFileSync(web + "add-client.js", "utf8")}
${readFileSync(web + "filters.js", "utf8")}
${readFileSync(web + "loading.js", "utf8")}
${readFileSync(web + "lesson-patterns.js", "utf8")}
${readFileSync(web + "lessons.js", "utf8")}
${readFileSync(web + "inbox.js", "utf8")}
${readFileSync(web + "lesson-actions.js", "utf8")}
const reduced = {matches:true, addEventListener(){}};
const canMove = () => false;
${readFileSync(web + "segments.js", "utf8")}
${readFileSync(web + "lesson-directory.js", "utf8")}
${readFileSync(web + "lesson-section.js", "utf8")}
${readFileSync(web + "remembered.js", "utf8")}
${readFileSync(web + "project-detail.js", "utf8")}
${readFileSync(web + "journey.js", "utf8")}
${readFileSync(web + "navigation.js", "utf8")}
(async () => { ${scenario} })()
`,
    {
      assert,
      settle,
      schedule: setTimeout,
      clearTimeout,
      tick: (ms: number) => t.mock.timers.tick(ms),
    },
  );
}
test("Connections reads lesson diagnostics only after saved permissions succeed", async (t) => {
  await interact(
    t,
    `
    await settle();
    session.labels.saved = "Saved";
    const permissions = hold("permissions");
    replies.connectionDiagnostics = {state:"unavailable"};
    const reading = visit("view", 2);
    await settle();
    assert.equal(calls.some(c => c.action === "connectionDiagnostics"), false);
    permissions.resolve({value:[{agent:"codex-desktop", approved:2}]});
    await reading;
    assert.deepEqual(calls.filter(c => c.action === "connectionDiagnostics"),
      [{action:"connectionDiagnostics", generation:1}]);
    assert.match(screenRoot.innerHTML, /2 recipients/);
    assert.match(screenRoot.innerHTML, /id="client-health"/);
    assert.match(screenRoot.innerHTML, /id="lesson-connections"/);
    const panel = $("lesson-connections");
    assert.match(panel.innerHTML, /Lesson connections unavailable/);
    assert.match(panel.innerHTML, />Refresh</);
    assert.doesNotMatch(panel.innerHTML, /No pending draft|Not approved/);
    replies.connectionDiagnostics = ${JSON.stringify(lessonConnections)};
    const retry = await click("refresh", panel);
    assert.deepEqual(retry.filter(c => c.action === "connectionDiagnostics"),
      [{action:"connectionDiagnostics", generation:2}]);
    assert.match($("lesson-connections").innerHTML, /Draft present/);
    assert.doesNotMatch($("lesson-connections").innerHTML, /Lesson connections unavailable/);
    `,
  );
});

test("Connections skips diagnostics when saved access is missing, busy or stale", async (t) => {
  await interact(
    t,
    `
    await settle();
    await visit("view", 2);
    assert.equal(screenRoot.innerHTML.match(/data-action="3"/g)?.length, 1);
    session.labels.saved = "Saved";
    for (const state of ["busy", "unavailable", "unsupported", "checkout-changed"]) {
      replies.permissions = {state};
      await visit("view", 2);
      if (state === "checkout-changed") assert.match(screenRoot.innerHTML, /project changed/);
      else assert.match(screenRoot.innerHTML, /id="client-health"/);
    }
    assert.equal(calls.some(c => c.action === "connectionDiagnostics"), false);
    `,
  );
});

test("a late diagnostic cannot replace a new checkout's result", async (t) => {
  await interact(
    t,
    `
    await settle();
    session.labels.saved = "Saved";
    replies.permissions = {value:[{agent:"codex", approved:1}]};
    const stale = hold("connectionDiagnostics");
    const first = visit("view", 2);
    await settle();
    assert.ok(calls.some(c => c.action === "connectionDiagnostics" && c.generation === 1));
    assert.match(screenRoot.innerHTML, /1 recipient/);
    assert.match(screenRoot.innerHTML, /Checking lesson connections/);
    checkScreen(false);
    replies.refresh = {labels:{project:"Other",saved:"Other saved"}, generation:2};
    replies.connectionDiagnostics = {state:"unavailable"};
    await visit("refresh");
    const current = $("lesson-connections").innerHTML;
    assert.match(current, /Lesson connections unavailable/);
    assert.match(screenRoot.innerHTML, /Other saved/);
    const selected = snapshot.connectionDiagnostics;
    assert.equal(selected.state, "unavailable");
    stale.resolve(${JSON.stringify(lessonConnections)});
    await first;
    assert.equal(snapshot.connectionDiagnostics, selected);
    assert.equal($("lesson-connections").innerHTML, current);
    assert.doesNotMatch(screenRoot.innerHTML, /Calendar|Draft present/);
    `,
  );
});

test("lesson reads require the saved source and drop replies across folder changes and close", async (t) => {
  await interact(
    t,
    `
  await settle();
  await visit("view",6);
  assert.match(screenRoot.innerHTML,/Choose a saved tasks folder/);
  assert.ok(!calls.some(c=>["lessons","lessonList"].includes(c.action)));
  session.labels.saved="Approved";
  for(const stale of [
    {state:"busy"},
    {treeLabel:"a1a2a3a4a5a6",value:{learning:true,items:[],withheld:1}},
  ]){
    const delayedRead=hold("lessons");
    const first=visit("view",6,undefined,{kind:"reports",page:0});
    await settle();
    assert.equal(labels.saved,"Approved");
    assert.equal(generation,1);
    delayed("Loading task reports…");
    assert.deepEqual(calls.at(-1),{action:"lessons",generation:1});
    replies.saved={generation:2,labels:{project:"Calendar",saved:"Other"}};
    replies.lessons={treeLabel:"f001c0defeed",value:{learning:true,items:[],withheld:0}};
    await visit("saved");
    assert.equal(generation,2);
    assert.match(screenRoot.innerHTML,/No retained reports/);
    assert.match(screenRoot.innerHTML,/Other/);
    delayedRead.resolve(stale);
    await first;
    assert.match(screenRoot.innerHTML,/f001c0defeed/);
    assert.doesNotMatch(screenRoot.innerHTML,/Approved|busy|Collected|a1a2a3a4a5a6|1 report withheld/);
  }
  const second=hold("lessons");
  const pending=visit("view",6);
  await settle();
  replies.close={labels:{},generation:3};
  await visit("close",6);
  second.resolve({state:"unsupported"});
  await pending;
  assert.match(screenRoot.innerHTML,/Choose project/);
  assert.doesNotMatch(screenRoot.innerHTML,/Calendar|Other|Private reports unsupported/);
  `,
  );
});
test("switching projects discards the old checkout label and counts", async (t) => {
  await interact(
    t,
    `
  await settle();
  session.labels.saved="Approved";
  const prior=hold("lessons");
  const pending=visit("view",6,undefined,{kind:"reports",page:0});
  await settle();
  assert.deepEqual(calls.at(-1),{action:"lessons",generation:1});
  replies.project={generation:2,labels:{project:"Replacement"}};
  await visit("project");
  assert.equal(page,6);
  assert.match(screenRoot.innerHTML,/Replacement/);
  const before=screenRoot.innerHTML;
  prior.resolve({treeLabel:"a1a2a3a4a5a6",value:{learning:true,items:[],withheld:1}});
  await pending;
  assert.equal(screenRoot.innerHTML,before);
  assert.doesNotMatch(screenRoot.innerHTML,/Calendar|Approved|a1a2a3a4a5a6|1 report withheld/);
  `,
  );
});
test("startup and its data reads share one deadline while quick changes stay silent", async (t) => {
  await interact(
    t,
    `
  session.labels.saved="Approved";
  const data = hold("projectTotals");
  assert.deepEqual(calls, [{action:"view"}]);
  checkScreen(true);
  tick(100);
  await settle();
  assert.equal(calls.at(-1).action, "projectTotals");
  tick(79);
  checkScreen(true);
  assert.deepEqual(writes, []);
  tick(1);
  const caption = "Loading projects…";
  checkScreen(true, caption);
  tick(500);
  assert.equal(alarms.length, 1);
  const expected = [["loading",false], ["loading-label",caption], ["privacy",caption]];
  assert.deepEqual(writes.sort(),expected.sort());
  data.resolve({value:[]});
  await settle();
  checkScreen(false);
  assert.match(screenRoot.innerHTML, /All projects/);
  const quick = visit("view", 3);
  assert.equal(screenRoot.innerHTML, "");
  assert.deepEqual(calls.at(-1), {action:"view"});
  tick(179);
  checkScreen(true);
  await quick;
  tick(500);
  checkScreen(false);
  assert.deepEqual(writes, expected);
  assert.match(screenRoot.innerHTML, /Project settings/);
  `,
  );
});

test("screen and Activity waits name the destination without exposing private data", async (t) => {
  await interact(
    t,
    `
  await settle();
  const empty = {labels:{}, generation:2};
  replies.daily = replies.baseline = {value:[]};
  for (const [target, caption, tab] of [
    [1, "Loading saved tasks…"], [2, "Loading client access…"], [3, "Loading project settings…"],
    [6, "Loading lessons…"], [5, "Loading capture…"],
    [5, "Loading capture…", 0], [5, "Loading timeline…", 1],
    [5, "Loading daily counts…", 2], [5, "Loading project facts…", 3]
  ]) {
    activity.tab = tab ?? 3;
    activity.query = "private";
    const read = hold("view");
    const opening = visit("view", target);
    delayed(caption);
    read.resolve(tab === undefined ? empty : session);
    await opening;
    checkScreen(false);
    assert.equal(page, target);
    assert.doesNotMatch(screenRoot.innerHTML, /Couldn’t load/);
  }
  `,
  );
});

test("new visits ignore superseded alarms, replies and failures even during repeated refresh", async (t) => {
  await interact(
    t,
    `
  await settle();
  const stale = hold("view"), original = visit("view", 1);
  const expired = alarms.at(-1);
  tick(100);
  replies.view = session;
  const quick = visit("view", 3);
  await quick;
  tick(100);
  checkScreen(false);
  assert.deepEqual(writes, []);
  assert.match(screenRoot.innerHTML, /Project settings/);
  const prior = hold("refresh"), old = visit("refresh");
  delayed("Loading project settings…");
  const middle = hold("refresh"), skipped = visit("refresh");
  checkScreen(true);
  const last = hold("refresh"), winner = visit("refresh");
  expired();
  checkScreen(true);
  delayed("Loading project settings…");
  stale.resolve(session);
  middle.reject(new Error("private"));
  await Promise.all([original, skipped]);
  checkScreen(true, "Loading project settings…");
  assert.equal(page, 3);
  assert.equal(screenRoot.innerHTML, "");
  last.resolve({labels:{project:"Winner"},generation:3});
  await winner;
  checkScreen(false);
  const html = screenRoot.innerHTML;
  assert.match(html, /Winner/);
  prior.reject(new Error("private"));
  await old;
  tick(500);
  checkScreen(false);
  assert.equal(screenRoot.innerHTML, html);
  assert.equal(page, 3);
  `,
  );
});

test("a cancelled chooser delays only the retained Activity reads and close cancels the wait", async (t) => {
  await interact(
    t,
    `
  await visit("view", 5);
  activity.tab = 1;
  const chooser = hold("project"), data = hold("explorer");
  const selecting = visit("project");
  tick(500);
  checkScreen(false);
  assert.deepEqual(writes, []);
  chooser.resolve({...session, cancelled:true});
  await settle();
  assert.equal(calls.at(-1).action, "records");
  delayed("Loading timeline…");
  const closing = hold("close"), closed = visit("close", 6);
  checkScreen(false);
  tick(500);
  checkScreen(false);
  closing.resolve({labels:{},generation:2});
  await closed;
  data.reject(new Error("private"));
  await selecting;
  tick(500);
  checkScreen(false);
  assert.equal(page, 6);
  assert.match(screenRoot.innerHTML, /Lessons/);
  assert.doesNotMatch(screenRoot.innerHTML, /Calendar|Old preview/);
  `,
  );
});

test("a rejected screen read stops the status and retry gets its own delay", async (t) => {
  await interact(
    t,
    `
  await settle();
  const read = hold("view"), opening = visit("view", 1);
  delayed("Loading saved tasks…");
  read.reject(new Error("private"));
  await opening;
  checkScreen(false, "", "Read stopped");
  assert.match(screenRoot.innerHTML, /Couldn’t load this view/);
  assert.doesNotMatch(screenRoot.innerHTML, /private/);
  const retry = hold("refresh"), refreshed = visit("refresh");
  delayed("Loading saved tasks…", "Read stopped");
  retry.resolve(session);
  await refreshed;
  checkScreen(false);
  assert.match(screenRoot.innerHTML, /Saved tasks/);
  assert.doesNotMatch(screenRoot.innerHTML, /Couldn’t load/);
  `,
  );
});

test("a rejected records query stays inline and a retry restores the timeline", async (t) => {
  await interact(
    t,
    `
  replies.explorer = {state:"busy"};
  await visit("view", 5);
  activity.tab = 1;
  const records = replies.records;
  for (const action of ["view","refresh"]) {
    const read = hold("records"), opening = visit(action);
    await settle();
    assert.equal(calls.at(-1).action, "records");
    delayed("Loading timeline…");
    if (action === "view") read.reject(new Error("private"));
    else read.resolve(records);
    await opening;
    checkScreen(false);
    assert.match(screenRoot.innerHTML, action === "view" ? /Can’t read this folder/ : /Old preview/);
    assert.doesNotMatch(screenRoot.innerHTML, /Couldn’t load|private/);
  }
  `,
  );
});

test("a missing first task stops the read and a fresh selection opens its detail", async (t) => {
  await interact(
    t,
    `
  session.labels.saved = "Approved";
  replies.catalog = {value:["Calendar review"]};
  for (const action of ["view", "refresh"]) {
    await visit(action, 1);
    checkScreen(false);
    assert.match(screenRoot.innerHTML, /Calendar review/);
    const detail = hold("handoff"), opening = visit("task", 1, 0);
    assert.deepEqual(calls.at(-1), {action:"handoff",generation:action === "view" ? 1 : 2,index:0});
    assert.equal(screenRoot.innerHTML, "");
    delayed("Loading task…");
    if (action === "view") detail.resolve({state:"stale-selection"});
    else detail.resolve({value:{savedAt:1000,done:{},checked:{},blocked:{},next:"Check weekends",warnings:[]}});
    await opening;
    if (action === "view") {
      checkScreen(false, "", "Read stopped");
      assert.match(screenRoot.innerHTML, /The saved tasks changed/);
    } else {
      checkScreen(false);
      assert.match(screenRoot.innerHTML, /Check weekends/);
    }
  }
  `,
  );
});

test("refresh discards a delayed record reply", async (t) => {
  await interact(
    t,
    `
  page = 5;
  activity.tab = 1;
  await visit("view", 5);
  assert.match(screenRoot.innerHTML, /Old preview/);
  const pending = visit("record", 5, 0);
  assert.deepEqual(calls.at(-1), { action: "record", generation: 1, index: 0 });
  delayed("Loading event…");
  replies.records = { value: { items: [], more: false } };
  await visit("refresh", 5);
  checkScreen(false);
  const fresh = snapshot, html = screenRoot.innerHTML;
  assert.match(html, /No matching events/);
  late.resolve({ value: oldRecord });
  await pending;
  checkScreen(false);
  assert.equal(snapshot, fresh);
  assert.equal(screenRoot.innerHTML, html);
  `,
  );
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

test("a client badge scopes paging and Back while Daily counts all clients for the task", async (t) => {
  await interact(
    t,
    String.raw`${scopedTimeline}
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
  `,
  );
});

test("invalid search keeps the scoped results, draft and applied event type until editing or clearing", async (t) => {
  await interact(
    t,
    String.raw`${scopedTimeline}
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
  `,
  );
});

test("lesson navigation requests one list at a time and never submits card data or decisions", async (t) => {
  await interact(
    t,
    `
  await settle();
  session.labels.saved="Approved";
  const draft={operation:"import",symptom:"timeout",agents:["codex"],blocked:false,sameRevision:true,
    problem:"Stopped. Extra detail.",fix:"Split the request",check:"Checked both results",ref:"Private ref"};
  replies.lessonList={treeLabel:"123456789abc",value:{items:[draft],more:true,withheld:0,full:false}};
  await visit("view",6);
  await click("lesson-desktop");
  assert.deepEqual(calls.slice(-2),[{action:"lessonList",generation:1,kind:"pending",page:0},{action:"lessonSection",generation:1,dark:true}]);
  assert.ok(!calls.some(c=>c.action==="lessons"));
  assert.match(screenRoot.innerHTML,/lesson-pending" aria-selected="true"/);
  assert.doesNotMatch(screenRoot.innerHTML,/Private ref/);
  assert.match(screenRoot.innerHTML,/Stopped[.]/);
  assert.doesNotMatch(JSON.stringify(snapshot),/Extra detail|Private ref|Split the request|Checked both results/);
  checkScreen(false,"","Review on Mac");
  replies.lessonList={treeLabel:"123456789abc",value:{items:[draft],more:false,withheld:0,full:false}};
  session.generation=2;
  assert.deepEqual(await click("lesson-next"),[{action:"view"},{action:"lessonList",generation:2,kind:"pending",page:1},{action:"lessonSection",generation:2,dark:true}]);
  assert.doesNotMatch(screenRoot.innerHTML,/lesson-next/);
  session.generation=3;
  assert.deepEqual(await click("lesson-prev"),[{action:"view"},{action:"lessonList",generation:3,kind:"pending",page:0},{action:"lessonSection",generation:3,dark:true}]);
  const start=calls.length;
  for (const action of ["lesson-next","lesson-prev","lesson-open-1","lesson-open-20","lesson-save","lesson-open-0"]) {
    await dispatch("click",{closest:()=>({dataset:{action},detached:action==="lesson-open-0"})});
  }
  assert.equal(calls.length,start);
  const choice=hold("lessonOpen");
  const review={dataset:{action:"lesson-open-0"}};
  await dispatch("click",{closest:()=>review});
  assert.equal(review.disabled,true);
  assert.equal(review.textContent,"Opening…");
  await click("lesson-open-0");
  assert.deepEqual(calls.slice(start),[{action:"lessonOpen",generation:3,index:0,dark:true}]);
  replies.lessonList={treeLabel:"123456789abc",value:{items:[],more:false,withheld:0,full:false}};
  session.generation=4;
  choice.resolve({state:"saved"});
  await settle();
  assert.deepEqual(calls.slice(start+1),[{action:"view"},{action:"lessonList",generation:4,kind:"pending",page:0},{action:"lessonSection",generation:4,dark:true}]);
  assert.match(screenRoot.innerHTML,/Lesson saved privately/);
  assert.doesNotMatch(screenRoot.innerHTML,/Stopped/);
  replies.lessonList={treeLabel:"123456789abc",value:{items:[{...draft,agents:[],sameRevision:null}],more:false,withheld:0,full:false}};
  session.generation=5;
  await click("lesson-saved");
  assert.deepEqual(calls.at(-1),{action:"lessonList",generation:5,kind:"saved",page:0});
  assert.match(screenRoot.innerHTML,/View saved lesson/);
  assert.doesNotMatch(screenRoot.innerHTML,/Lesson saved privately/);
  const failure=hold("lessonOpen");
  await click("lesson-open-0");
  session.generation=6;
  failure.reject(Error("Private failure"));
  await settle();
  assert.match(screenRoot.innerHTML,/Result unknown. Refresh and check both For review and Saved/);
  assert.doesNotMatch(screenRoot.innerHTML,/Private failure/);
  assert.equal(calls.filter(c=>c.action==="lessonOpen").length,2);
  assert.deepEqual(calls.filter(c=>c.action==="lessonOpen").at(-1),{action:"lessonOpen",generation:5,index:0,dark:true});
  assert.deepEqual(calls.at(-1),{action:"lessonList",generation:6,kind:"saved",page:0});
  replies.lessons={value:{learning:true,items:[],withheld:0}};
  session.generation=7;
  replies.catalog={value:[]};
  let focused;
  screenRoot.querySelector=selector=>({focus(){focused=selector;}});
  await visit("view",1);
  await click("lesson-reports");
  assert.equal(focused,"h1");
  assert.deepEqual(calls.at(-1),{action:"lessons",generation:7});
  assert.match(screenRoot.innerHTML,/No retained reports/);
  checkScreen(false);
  focused=undefined;
  await visit("refresh");
  assert.equal(focused,"h1");
  assert.match(screenRoot.innerHTML,/<h1[^>]*>Task reports/);
  await visit("view",6);
  assert.equal(focused,"h1");
  `,
  );
});

test("late lists and decisions cannot repopulate a replaced Lessons view", async (t) => {
  await interact(
    t,
    `
  await settle();
  session.labels.saved="Approved";
  const first=hold("lessonList");
  const loading=visit("view",6);
  await settle();
  await visit("view",3);
  first.resolve({treeLabel:"123456789abc",value:{items:[],withheld:5,full:true,more:false}});
  await loading;
  assert.doesNotMatch(screenRoot.innerHTML,/withheld|inbox is full/);
  replies.lessonList={treeLabel:"123456789abc",value:{items:[{operation:"build",symptom:"timeout",agents:["cursor"],blocked:false,sameRevision:false,
    problem:"Old problem",fix:"Changed job",check:"Ran tests"}],more:false,withheld:0,full:false}};
  await visit("view",6);
  const decision=hold("lessonOpen");
  await click("lesson-open-0");
  replies.close={labels:{},generation:2};
  await visit("close",6);
  const count=calls.length;
  decision.resolve({state:"saved"});
  await settle();
  assert.equal(calls.length,count);
  assert.equal(page,6);
  assert.doesNotMatch(screenRoot.innerHTML,/Old problem|Lesson saved privately|Approved/);
  `,
  );
});

test("interrupted lesson changes require recovery and refresh only reads the list", async (t) => {
  await interact(
    t,
    `
  await settle();
  session.labels.saved="Approved";
  replies.lessonList={treeLabel:"123456789abc",value:{items:[{operation:"build",symptom:"timeout",agents:["cursor"],blocked:false,sameRevision:true,
    problem:"Stopped",fix:"Changed job",check:"Ran tests"}],more:false,withheld:0,full:false}};
  await visit("view",6);
  await click("lesson-desktop");
  const failure=hold("lessonOpen");
  await click("lesson-open-0");
  replies.lessonList={state:"needs-recovery"};
  const start=calls.length;
  failure.reject(Error("Private failure"));
  await settle();
  assert.match(screenRoot.innerHTML,/folder needs recovery/);
  assert.match(screenRoot.innerHTML,/last change is unknown.*recover this folder.*refresh and check/);
  assert.doesNotMatch(screenRoot.innerHTML,/Retry|Private failure|lesson-open|saved privately|Stopped/);
  assert.equal(screenRoot.innerHTML.match(/id="lesson-outcome"/g).length,1);
  replies.lessonList={treeLabel:"123456789abc",value:{items:[],more:false,withheld:0,full:false}};
  await visit("refresh");
  assert.deepEqual(calls.slice(start).map(c=>c.action),["view","lessonList","lessonSection","refresh","projectDirectory","lessonList","lessonSection"]);
  assert.match(screenRoot.innerHTML,/No suggestions for review/);
  assert.doesNotMatch(screenRoot.innerHTML,/unknown|recovery|saved privately/);
  `,
  );
});

test("lesson tab arrows only move focus and Enter or Space replaces an open review with a fresh list", async (t) => {
  await interact(
    t,
    `
  await settle();
  session.labels.saved="Approved";
  const item={operation:"test",symptom:"timeout",agents:["claude"],blocked:false,sameRevision:true,
    problem:"Stopped",fix:"Split checks",check:"Ran tests"};
  replies.lessonList={treeLabel:"123456789abc",value:{items:[item],more:false,full:false,withheld:0}};
  await visit("view",6);
  await click("lesson-desktop");
  assert.match(screenRoot.innerHTML,/role="tablist" aria-label="Lesson views"/);
  assert.match(screenRoot.innerHTML,/role="tabpanel" aria-labelledby="lesson-tab-pending"/);
  assert.equal(screenRoot.innerHTML.match(/aria-selected="true" aria-controls="lesson-panel" tabindex="0"/g).length,1);
  assert.equal(screenRoot.innerHTML.match(/aria-selected="false" aria-controls="lesson-panel" tabindex="-1"/g).length,1);
  let focused=0;
  const tabs=["pending","saved"].map((kind,index)=>({
    dataset:{action:"lesson-"+kind},
    parentElement:{querySelectorAll:()=>tabs}, matches:selector=>selector===".segments [role=tab]",
    focus(){focused=index;},
    click(){dispatch("click",{closest:()=>this});}
  }));
  const key=async key=>{
    let prevented=false;
    const sent=await dispatch("keydown",tabs[focused],{key,preventDefault(){prevented=true;}});
    assert.equal(prevented,true);
    return sent;
  };
  const first=hold("lessonOpen");
  await click("lesson-open-0");
  for (const [name,index] of [["ArrowLeft",1],["ArrowRight",0],["End",1],["Home",0],["ArrowRight",1]]) {
    assert.deepEqual(await key(name),[]);
    assert.equal(focused,index);
  }
  session.generation=2;
  replies.lessonList={treeLabel:"123456789abc",value:{items:[{...item,agents:[],sameRevision:null}],more:false,full:false,withheld:0}};
  assert.deepEqual(await key("Enter"),[{action:"view"},{action:"lessonList",generation:2,kind:"saved",page:0}]);
  assert.match(screenRoot.innerHTML,/role="tabpanel" aria-labelledby="lesson-tab-saved"/);
  const second=hold("lessonOpen");
  assert.deepEqual(await click("lesson-open-0"),[{action:"lessonOpen",generation:2,index:0,dark:true}]);
  const count=calls.length;
  first.resolve({state:"saved"});
  await settle();
  assert.equal(calls.length,count);
  assert.doesNotMatch(screenRoot.innerHTML,/Lesson saved privately/);
  assert.deepEqual(await click("lesson-open-0"),[]);
  replies.lessons={value:{learning:true,items:[],withheld:0}};
  session.generation=3;
  assert.deepEqual(await key("ArrowRight"),[]);
  assert.deepEqual(await key(" "),[{action:"view"},{action:"lessonList",generation:3,kind:"pending",page:0},{action:"lessonSection",generation:3,dark:true}]);
  second.reject(Error("Previous panel closed"));
  await settle();
  assert.equal(calls.length,count+3);
  assert.match(screenRoot.innerHTML,/lesson-tab-pending/);
  assert.doesNotMatch(screenRoot.innerHTML,/Result unknown|Previous panel closed/);
  `,
  );
});

test("a project picker change invalidates an open native review before its reply", async (t) => {
  await interact(
    t,
    `
  await settle();
  session.labels.saved="Approved";
  replies.lessonList={treeLabel:"123456789abc",value:{items:[{operation:"test",symptom:"timeout",agents:["grok"],blocked:false,sameRevision:true,
    problem:"Past issue",fix:"Split job",check:"Reran tests"}],more:false,full:false,withheld:0}};
  await visit("view",6);
  await click("lesson-desktop");
  const waiting=hold("lessonOpen");
  await click("lesson-open-0");
  replies.project={labels:{project:"Replacement"},generation:2};
  const start=calls.length;
  await visit("project");
  assert.equal(page,6);
  assert.match(screenRoot.innerHTML,/Replacement/);
  waiting.resolve({state:"saved"});
  await settle();
  assert.deepEqual(calls.slice(start),[{action:"project"},{action:"lessonSection",generation:2,dark:true}]);
  assert.doesNotMatch(screenRoot.innerHTML,/Past issue|Lesson saved privately|Approved/);
  `,
  );
});

test("returning to the list restores focus and position, then the same slot opens only with a fresh generation", async (t) => {
  await interact(
    t,
    `
  await settle();
  session.labels.saved="Approved";
  const item={operation:"build",symptom:"timeout",agents:["claude"],blocked:false,sameRevision:true,problem:"A build timed out"};
  replies.lessonList={treeLabel:"123456789abc",value:{items:[item,item],more:false,full:false,withheld:0}};
  await visit("view",6);
  const scroll=screenRoot.parentElement;
  scroll.scrollTop=365;
  let focused="",revealed=false;
  screenRoot.querySelector=selector=>selector.startsWith("[data-action=") ? {
    offsetTop:500,
    focus(options){assert.equal(options.preventScroll,true);focused=selector;},
    scrollIntoView(options){revealed=options.block==="nearest";}
  } : null;
  const prior={dataset:{action:"lesson-open-1"},offsetTop:450};
  const decision=hold("lessonOpen");
  await dispatch("click",{closest:()=>prior});
  session.generation=2;
  decision.resolve({state:"cancelled"});
  await settle();
  assert.equal(focused,'[data-action="lesson-open-1"]');
  assert.equal(scroll.scrollTop,415);
  assert.equal(revealed,true);
  prior.detached=true;
  assert.deepEqual(await dispatch("click",{closest:()=>prior}),[]);
  const next=hold("lessonOpen");
  assert.deepEqual(await click("lesson-open-1"),[{action:"lessonOpen",generation:2,index:1,dark:true}]);
  session.generation=3;
  next.resolve({state:"stale"});
  await settle();
  assert.match(screenRoot.innerHTML,/list changed/);
  `,
  );
});

test("forgetting the last saved lesson on a later page opens the previous page once with a new offer", async (t) => {
  await interact(
    t,
    `
  await settle();
  session.labels.saved="Approved";
  const item={operation:"build",symptom:"timeout",agents:[],blocked:false,sameRevision:null,problem:"A build timed out"};
  const last={treeLabel:"123456789abc",value:{items:[item],more:false,full:false,withheld:0}};
  replies.lessonList=last;
  await visit("view",6,undefined,{kind:"saved",page:1});
  let focused;
  screenRoot.querySelector=selector=>selector.startsWith("[data-action=") ? {
    focus(){focused=selector;},scrollIntoView(){}
  } : null;
  const decision=hold("lessonOpen");
  await click("lesson-open-0");
  const start=calls.length;
  let serial=1;
  Object.defineProperty(replies,"view",{get(){return {...session,generation:++serial};}});
  Object.defineProperty(replies,"lessonList",{get(){
    return {treeLabel:"123456789abc",value:{items:serial===2?[]:Array(20).fill(item),more:false,full:false,withheld:0}};
  }});
  decision.resolve({state:"forgotten"});
  await settle();
  assert.deepEqual(calls.slice(start),[
    {action:"view"},{action:"lessonList",generation:2,kind:"saved",page:1},
    {action:"view"},{action:"lessonList",generation:3,kind:"saved",page:0}
  ]);
  assert.equal(focused,'[data-action="lesson-open-19"]');
  assert.match(screenRoot.innerHTML,/Lesson forgotten/);
  assert.doesNotMatch(screenRoot.innerHTML,/lesson-prev|No visible lessons/);
  `,
  );
});

test("a checkout-wide withheld count survives a return to the previous saved page", async (t) => {
  await interact(
    t,
    `
  await settle();
  session.labels.saved="Approved";
  replies.lessonList={treeLabel:"123456789abc",value:{items:[{operation:"test",symptom:"timeout",problem:"A run timed out",agents:[],blocked:false,sameRevision:null}],more:false,withheld:1,full:false}};
  await visit("view",6,undefined,{kind:"saved",page:1});
  const decision=hold("lessonOpen");
  await click("lesson-open-0");
  const prior=replies.lessonList;
  let serial=1;
  Object.defineProperty(replies,"view",{get(){return {...session,generation:++serial};}});
  Object.defineProperty(replies,"lessonList",{get(){
    return serial===2?{treeLabel:"123456789abc",value:{items:[],more:false,withheld:1,full:false}}:prior;
  }});
  const start=calls.length;
  decision.resolve({state:"forgotten"});
  await settle();
  assert.deepEqual(calls.slice(start),[
    {action:"view"},{action:"lessonList",generation:2,kind:"saved",page:1},
    {action:"view"},{action:"lessonList",generation:3,kind:"saved",page:0}]);
  assert.match(screenRoot.innerHTML,/1 item withheld/);
  assert.match(screenRoot.innerHTML,/A run timed out/);
  assert.doesNotMatch(screenRoot.innerHTML,/lesson-prev/);
  `,
  );
});

test("blocked and malformed offers cannot post an open, and a newly blocked decision refreshes the visible card", async (t) => {
  await interact(
    t,
    `
  await settle();
  session.labels.saved="Approved";
  const draft={operation:"build",symptom:"timeout",agents:["claude"],sameRevision:true,problem:"A build timed out"};
  const blocked={...draft,blocked:true};
  replies.lessonList={treeLabel:"123456789abc",value:{items:[blocked,draft,{...draft,blocked:false}],more:false,full:false,withheld:0}};
  await visit("view",6);
  assert.deepEqual(await click("lesson-open-0"),[]);
  assert.deepEqual(await click("lesson-open-1"),[]);
  const decision=hold("lessonOpen");
  assert.deepEqual(await click("lesson-open-2"),[{action:"lessonOpen",generation:1,index:2,dark:true}]);
  session.generation=2;
  replies.lessonList={treeLabel:"123456789abc",value:{items:[blocked,blocked,blocked],more:false,full:false,withheld:1}};
  decision.resolve({state:"blocked"});
  await settle();
  assert.match(screenRoot.innerHTML,/Review paused. A matching copy is withheld/);
  assert.doesNotMatch(screenRoot.innerHTML,/list changed|Lesson saved privately/);
  assert.match(screenRoot.innerHTML,/disabled data-action="lesson-open-2"/);
  assert.deepEqual(await click("lesson-open-2"),[]);
  `,
  );
});

test("only a single valid decision state can claim success", async (t) => {
  await interact(
    t,
    `
  await settle();
  session.labels.saved="Approved";
  const draft={operation:"build",symptom:"timeout",agents:["claude"],sameRevision:true,problem:"A build timed out",blocked:false};
  replies.lessonList={treeLabel:"123456789abc",value:{items:[draft],more:false,full:false,withheld:0}};
  await visit("view",6);
  await click("lesson-desktop");
  let getter=false;
  for(const reply of [
    {state:"saved",extra:"Private text"}, {state:["saved"]}, {state:"forgotten"},
    Object.create({state:"saved"}), {get state(){getter=true;return "saved";}},
    {state:"dismissed",[Symbol()]:true}, {state:"unknown-state"}, {state:"uncertain"}, null
  ]){
    replies.lessonOpen=reply;
    const before=session.generation++;
    assert.deepEqual(await click("lesson-open-0"),[
      {action:"lessonOpen",generation:before,index:0,dark:true},
      {action:"view"},{action:"lessonList",generation:before+1,kind:"pending",page:0},{action:"lessonSection",generation:before+1,dark:true}]);
    assert.match(screenRoot.innerHTML,/Result unknown. Refresh and check both For review and Saved/);
    assert.doesNotMatch(screenRoot.innerHTML,/Private text|Lesson saved privately|Lesson forgotten|Matching suggestions/);
  }
  assert.equal(getter,false);
  `,
  );
});

test("a local-only open refusal gives the local disk guidance", async (t) => {
  await interact(
    t,
    `
    await settle();
    session.labels.saved="Approved";
    const item={operation:"build",symptom:"timeout",agents:["claude"],blocked:false,sameRevision:true,problem:"A build timed out"};
    replies.lessonList={treeLabel:"123456789abc",value:{items:[item],more:false,full:false,withheld:0}};
    await visit("view",6);
    const decision=hold("lessonOpen");
    await click("lesson-open-0");
    session.generation=2;
    replies.lessonList={state:"local-only"};
    decision.resolve({state:"local-only"});
    await settle();
    assert.match(screenRoot.innerHTML,/id="lesson-outcome"[^>]*>Choose a folder on a local disk, outside cloud storage\./);
    assert.doesNotMatch(screenRoot.innerHTML,/Result unknown|lesson-open-|A build timed out/);
    assert.equal(calls.filter(c=>c.action==="lessonOpen").length,1);
    `,
  );
});

test("the first list from a cloud folder gives local disk guidance without stale cards", async (t) => {
  await interact(
    t,
    `
    await settle();
    session.labels.saved="Approved";
    replies.lessonList={state:"local-only"};
    await visit("view",6);
    assert.match(screenRoot.innerHTML,/Choose a folder on a local disk, outside cloud storage/);
    assert.doesNotMatch(screenRoot.innerHTML,/Result unknown|lesson-open-/);
    `,
  );
});

test("an interrupted review gives one neutral warning per list until another review opens", async (t) => {
  await interact(
    t,
    `
  await settle();
  session.labels.saved="Approved";
  const draft={operation:"test",symptom:"timeout",problem:"Old problem",agents:["claude"],sameRevision:true,blocked:false};
  const list={treeLabel:"123456789abc",value:{items:[draft],more:false,full:false,withheld:0}};
  replies.lessonList=list;
  await visit("view",6);
  const decision=hold("lessonOpen");
  await click("lesson-open-0");
  const fresh={treeLabel:"fedcba098765",value:{...list.value,items:[{...draft,problem:"New problem"}]}};
  replies.lessonList={...fresh,interrupted:true};
  session.generation=2;
  session.labels.project="Replacement";
  await visit("view",6);
  const warning="An earlier review ended before confirmation. Check For review and Saved in the original checkout before deciding again.";
  assert.equal(screenRoot.innerHTML.split(warning).length,2);
  assert.match(screenRoot.innerHTML,/New problem/);
  const before=screenRoot.innerHTML;
  decision.resolve({state:"saved"});
  await settle();
  assert.equal(screenRoot.innerHTML,before);
  assert.doesNotMatch(before,/Old problem|Lesson saved privately|123456789abc|Calendar/);
  session.generation=3;
  await visit("view",6);
  assert.equal(screenRoot.innerHTML.split(warning).length,2);
  const cancel=hold("lessonOpen");
  await click("lesson-open-0");
  session.generation=4;
  replies.lessonList=fresh;
  cancel.resolve({state:"cancelled"});
  await settle();
  assert.ok(!screenRoot.innerHTML.includes(warning));
  assert.match(screenRoot.innerHTML,/Review cancelled/);
  for(const extra of [{interrupted:false},{interrupted:"true"},{interrupted:true,private:"old"},{state:"busy"}]){
    replies.lessonList={...fresh,...extra};
    await visit("view",6);
    assert.match(screenRoot.innerHTML,/Lessons unavailable/);
    assert.doesNotMatch(screenRoot.innerHTML,/earlier review|New problem|lesson-open/);
  }
  `,
  );
});

for (const [kind, outcome, message] of [
  ["pending", "saved", "Lesson saved privately"],
  ["pending", "dismissed", "Matching suggestions in this checkout are hidden"],
  ["saved", "forgotten", "Lesson forgotten"],
]) {
  for (const [readState, guidance] of [
    ["needs-recovery", "/folder needs recovery.*recover this folder/s"],
    ["checkout-changed", "/project changed.*Refresh/"],
    ["local-only", "/Choose a folder on a local disk, outside cloud storage/"],
    ["missing", "/Choose a saved tasks folder/"],
    ["unavailable", "/Can’t read this folder/"],
  ]) {
    test(`${outcome} acknowledgment survives the ${readState} list response`, async (t) => {
      await interact(
        t,
        `
        await settle();
        session.labels.saved="Approved";
        const kind=${JSON.stringify(kind)}, outcome=${JSON.stringify(outcome)};
        const item={operation:"build",symptom:"timeout",agents:kind==="pending"?["claude"]:[],blocked:false,sameRevision:kind==="pending"?true:null,problem:"Synthetic old card"};
        replies.lessonList={treeLabel:"123456789abc",value:{items:[item],more:false,full:false,withheld:0}};
        await visit("view",6,undefined,{kind,page:0});
        let focused;
        screenRoot.querySelector=selector=>({focus(){focused=selector;}});
        const decision=hold("lessonOpen");
        await click("lesson-open-0");
        replies.lessonList={state:${JSON.stringify(readState)}};
        session.generation=2;
        decision.resolve({state:outcome});
        await settle();
        assert.ok(screenRoot.innerHTML.includes(${JSON.stringify(message)}));
        assert.match(screenRoot.innerHTML,${guidance});
        assert.doesNotMatch(screenRoot.innerHTML,/last change is unknown|Result unknown|Synthetic old card|lesson-open-/);
        assert.equal(screenRoot.innerHTML.match(/id="lesson-outcome"/g).length,1);
        assert.equal(focused,"#lesson-outcome");
        assert.equal(calls.filter(c=>c.action==="lessonOpen").length,1);
      `,
      );
    });
  }
}

test("a lost acknowledgment followed by a changed checkout still warns against an uncertain retry", async (t) => {
  await interact(
    t,
    `
    await settle();
    session.labels.saved="Approved";
    const item={operation:"build",symptom:"timeout",agents:["claude"],blocked:false,sameRevision:true,problem:"Synthetic old card"};
    replies.lessonList={treeLabel:"123456789abc",value:{items:[item],more:false,full:false,withheld:0}};
    await visit("view",6);
    const decision=hold("lessonOpen");
    await click("lesson-open-0");
    replies.lessonList={state:"checkout-changed"};
    session.generation=2;
    decision.reject(Error("Private failure"));
    await settle();
    assert.match(screenRoot.innerHTML,/Result unknown. Refresh and check both For review and Saved/);
    assert.match(screenRoot.innerHTML,/project changed.*Refresh/);
    assert.doesNotMatch(screenRoot.innerHTML,/Private failure|Synthetic old card|lesson-open-|Lesson saved privately/);
    assert.equal(calls.filter(c=>c.action==="lessonOpen").length,1);
  `,
  );
});

for (const [firstOutcome, secondOutcome] of [
  ["saved", "dismissed"],
  ["blocked", "blocked"],
]) {
  test(`a disabled replacement slot after ${firstOutcome} focuses the nearest enabled row before the status fallback`, async (t) => {
    await interact(
      t,
      `
    await settle();
    session.labels.saved="Approved";
    const item={operation:"build",symptom:"timeout",agents:["claude"],blocked:false,sameRevision:true,problem:"A build timed out"};
    const blocked={...item,blocked:true};
    const value=items=>({treeLabel:"123456789abc",value:{items,more:false,full:false,withheld:0}});
    replies.lessonList=value([item,blocked,blocked,item,item]);
    await visit("view",6);
    let focused;
    screenRoot.querySelector=selector=>{
      const match=/lesson-open-(\\d+)/.exec(selector);
      if(match) return {disabled:snapshot.lessons.value.items[Number(match[1])].blocked,focus(){focused=selector;},scrollIntoView(){}};
      return {focus(){focused=selector;}};
    };
    const first=hold("lessonOpen");
    await click("lesson-open-3");
    session.generation=2;
    replies.lessonList=value([item,blocked,blocked,blocked,item]);
    first.resolve({state:${JSON.stringify(firstOutcome)}});
    await settle();
    assert.equal(focused,'[data-action="lesson-open-4"]');
    const second=hold("lessonOpen");
    await click("lesson-open-4");
    session.generation=3;
    replies.lessonList=value([blocked]);
    second.resolve({state:${JSON.stringify(secondOutcome)}});
    await settle();
    assert.equal(focused,"#lesson-outcome");
    assert.deepEqual(calls.filter(c=>c.action==="lessonOpen"),[
      {action:"lessonOpen",generation:1,index:3,dark:true},
      {action:"lessonOpen",generation:2,index:4,dark:true}
    ]);
  `,
    );
  });
}

for (const [state, message] of [
  ["stale", "The list changed."],
  ["blocked", "Review paused."],
]) {
  test(
    "a " + state + " opening preserves both explanations in one status",
    async (t) => {
      await interact(
        t,
        `
    await settle();
    session.labels.saved="Approved";
    const draft={operation:"test",symptom:"timeout",problem:"Old problem",agents:["claude","codex"],sameRevision:true,blocked:false};
    const list={treeLabel:"123456789abc",value:{items:[draft],more:false,full:false,withheld:0}};
    replies.lessonList={...list,interrupted:true};
    await visit("view",6);
    const decision=hold("lessonOpen");
    await click("lesson-open-0");
    replies.lessonList={...list,interrupted:true,value:{...list.value,items:[
      {...draft,problem:"Updated problem",blocked:true},
      {...draft,problem:"Other problem"}
    ]}};
    session.generation=2;
    let focused;
    screenRoot.querySelector=selector=>({disabled:selector.includes("lesson-open-0"),focus(){focused=selector;},scrollIntoView(){}});
    decision.resolve({state:"${state}"});
    await settle();
    const page=screenRoot.innerHTML;
    assert.match(page,/Claude Code, Codex CLI/);
    assert.doesNotMatch(page,/Old problem|Lesson saved privately|Result unknown/);
    assert.equal(page.split('id="lesson-outcome"').length,2);
    const notice=page.split('id="lesson-outcome"')[1].split("</p>")[0];
    assert.match(notice,/An earlier review ended before confirmation/);
    assert.equal(focused,"${state}"==="stale"?"#lesson-outcome":'[data-action="lesson-open-1"]');
    assert.ok(notice.includes("${message}"));
    assert.equal(calls.filter(c=>c.action==="lessonOpen").length,1);
    `,
      );
    },
  );
}

test("the native enrollment return refresh discards cards and supersedes delayed lesson replies", async (t) => {
  await interact(
    t,
    `
    await settle();
    session.labels.saved="Approved";
    const card={operation:"test",symptom:"timeout",problem:"Revoked private card",agents:["claude"],sameRevision:true,blocked:false};
    const list=items=>({treeLabel:"123456789abc",value:{items,more:false,full:false,withheld:0}});
    replies.lessonList=list([card]);
    await visit("view",6);
    await click("lesson-desktop");
    assert.match(screenRoot.innerHTML,/Revoked private card/);
    const decision=hold("lessonOpen");
    await click("lesson-open-0");
    const count=calls.length;
    const old=hold("lessonList");
    const reading=visit("view",6);
    await settle();
    const refresh=hold("refresh");
    const returning=visit("refresh");
    assert.equal(screenRoot.innerHTML,"");
    assert.doesNotMatch(JSON.stringify(snapshot),/Revoked private card/);
    replies.lessonList=list([]);
    refresh.resolve({labels:session.labels,generation:2});
    await returning;
    const fresh=screenRoot.innerHTML;
    assert.match(fresh,/No suggestions for review/);
    old.resolve(list([card]));
    decision.resolve({state:"saved"});
    await reading;
    await settle();
    assert.equal(screenRoot.innerHTML,fresh);
    assert.deepEqual(calls.slice(count).map(c=>c.action),["view","lessonList","refresh","projectDirectory","lessonList","lessonSection"]);
    assert.doesNotMatch(fresh,/Revoked private card|lesson-open-|Lesson saved privately/);
  `,
  );
});

test("the native section receives no draft data with no project or an unavailable inbox", async (t) => {
  await interact(
    t,
    `
    await settle();
    session.labels={};
    replies.lessonSection={problem:"A native-only draft",ref:"Private handle"};
    await visit("view",6);
    await click("lesson-desktop");
    assert.ok(!calls.some(c=>["lessons","lessonList"].includes(c.action)));
    assert.deepEqual(calls.at(-1),{action:"lessonSection",generation:1,dark:true});
    assert.doesNotMatch(screenRoot.innerHTML,/native-only|Private handle/);
    session.labels={project:"Calendar",saved:"Approved"};
    replies.lessonList={state:"unavailable"};
    await visit("view",6);
    assert.deepEqual(calls.at(-1),{action:"lessonSection",generation:1,dark:true});
    assert.doesNotMatch(screenRoot.innerHTML,/native-only|Private handle/);
    await visit("view",1);
    assert.deepEqual(await dispatch("click",{closest:()=>({dataset:{action:"lesson-unassigned"}})}),[]);
  `,
  );
});

test("a changed checkout keeps Task reports under Saved tasks and offers no Desktop action", async (t) => {
  await interact(
    t,
    `
    await settle();
    session.labels.saved="Approved";
    replies.catalog={value:[]};
    replies.lessons={state:"checkout-changed"};
    await visit("view",1);
    const requests=await click("lesson-reports");
    assert.deepEqual(requests.map(c=>c.action),["view","lessons"]);
    assert.match(screenRoot.innerHTML,/>Task reports</);
    assert.match(screenRoot.innerHTML,/>Saved tasks /);
    assert.match(screenRoot.innerHTML,/project changed/);
    assert.doesNotMatch(screenRoot.innerHTML,/lesson-unassigned/);
  `,
  );
});

test("in-place tabs clear private results immediately, reject late replies and retire the fallback", async (t) => {
  await interact(
    t,
    `
    await settle();
    session.labels.saved="Approved";
    const list = problem => ({treeLabel:"123456",value:{items:[
      {problem,operation:"test",symptom:"timeout",sameRevision:true,agents:["codex"],blocked:false}
    ],more:false,full:false,withheld:0}});
    replies.lessonList=list("Prior result");
    await visit("view",6);
    await click("lesson-desktop");
    const panel=node("lesson-panel");
    const marker={getBoundingClientRect:()=>({}),getAnimations:()=>[]};
    const bar={querySelector:()=>marker,querySelectorAll:()=>[pending,saved]};
    let focused;
    const tab=kind=>Object.assign(node("lesson-tab-"+kind),{
      parentElement:bar,focus(){focused=this;},getAttribute:()=>"lesson-panel",
      append(item){assert.equal(item,marker);}
    });
    const pending=tab("pending"), saved=tab("saved");
    const remember = {dataset:{action:"pair-remember"}};
    screenRoot.querySelector = selector => {
      if (selector.includes("pair-remember")) return remember;
      if (selector==="#lesson-panel") return panel;
      if (selector.includes("lesson-pending")) return pending;
      if (selector.includes("lesson-saved")) return saved;
      return null;
    };
    panel.insertAdjacentHTML=(_,html)=>{panel.innerHTML+=html;};
    const failed=hold("lessonSection");
    await visit("view",6,undefined,{kind:"pending",page:0});
    failed.reject(Error("refused"));
    await settle();
    assert.match(panel.innerHTML,/Prior result/);
    assert.match(panel.innerHTML,/lesson-unassigned/);
    assert.equal(node("desktop-drafts")["aria-pressed"],"false");
    assert.equal(node("workspace").hasAttribute("data-desktop-section"),false);
    replies.lessonSection={};
    assert.deepEqual(await click("lesson-desktop"),[{action:"lessonSection",generation:1,dark:true}]);
    assert.equal(node("desktop-drafts")["aria-pressed"],"true");
    const pin = hold("rememberLessons");
    const firstChoice = pairAction(remember);
    assert.equal(remember.disabled,true);
    const slow=hold("lessonList");
    const first=visit("view",6,undefined,{kind:"saved",page:0});
    pin.reject(Error("selection retired"));
    await firstChoice;
    assert.equal(remember.disabled,false);
    assert.equal($("pair-status").textContent,"");
    assert.equal(panel.innerHTML,"");
    assert.equal(focused,saved);
    await settle();
    replies.lessonSection={};
    replies.lessonList=list("Newest result");
    await visit("view",6,undefined,{kind:"pending",page:0});
    assert.equal(focused,pending);
    assert.equal(panel["aria-labelledby"],pending.id);
    assert.match(panel.innerHTML,/Newest result/);
    assert.doesNotMatch(panel.innerHTML,/lesson-unassigned|Prior result/);
    const current=panel.innerHTML;
    slow.resolve(list("Stale reply"));
    await first;
    assert.equal(panel.innerHTML,current);
    assert.equal(focused,pending);
  `,
  );
});

test("comparison reads are scoped to a generation and cannot populate another page", async (t) => {
  await interact(
    t,
    `
 await settle();
 assert.deepEqual(calls,[{action:"view"},{action:"projectTotals",generation:1}]);
 const slow=hold("projectClients");
 const opening=visit("view",4);
 await settle();
 assert.deepEqual(calls.at(-1),{action:"projectClients",generation:1});
 delayed("Loading connections…");
 await visit("view",0);
 slow.resolve({value:[{name:"Late",state:"missing"}]});
 await opening;
 assert.match(screenRoot.innerHTML,/All projects/);
 assert.doesNotMatch(screenRoot.innerHTML,/Late/);
 replies.project={generation:2,labels:{project:"Selected"}};
 await visit("project");
 assert.equal(page,3);
 assert.match(screenRoot.innerHTML,/Selected/);
 assert.deepEqual(calls.map(c=>c.action),["view","projectTotals","view","projectClients","view","projectTotals","project"]);
 `,
  );
});

test("Lessons shows only project names and keeps unknown counts distinct from zero", async (t) => {
  await interact(
    t,
    `
   await settle();
   assert.match($("primary").innerHTML,/Projects.*Connections.*Lessons/s);
   assert.doesNotMatch($("side").innerHTML,/Lessons/);
   session.labels={};
   const totals={total:12345,tool:12340,prompt:4,stop:1,checkpoint:0};
   replies.projectDirectory={automatic:[{name:"<Calendar>",value:{totals}}],value:[{name:"Private custom folder"}],incomplete:true};
   assert.deepEqual(await click("6",$("primary")),[{action:"view"},{action:"projectDirectory",generation:1}]);
   const dir=$("lesson-directory");
   assert.equal(dir.hidden,false);
   assert.match(dir.innerHTML,/&lt;Calendar&gt;.*Refresh/s);
   assert.doesNotMatch(dir.innerHTML,/Events|12,345|Prompts|class="mix"/);
   const counts=$("lesson-totals");
   assert.match(counts.innerHTML,/For review.*—.*Saved.*—/s);
   assert.doesNotMatch(dir.innerHTML,/<Calendar>|Private custom folder|data-action="(?:project|pair-|saved)/);
   assert.match(screenRoot.innerHTML,/Choose project/);
   assert.doesNotMatch(screenRoot.innerHTML,/on this page|<Calendar>/);
   assert.deepEqual(await click("lesson-desktop"),[{action:"lessonSection",generation:1,dark:true}]);
   await click("lesson-desktop");
   assert.equal($("workspace").hasAttribute("data-desktop-section"),false);
   await visit("view",0);
   assert.equal(dir.hidden,false);
   assert.doesNotMatch(dir.innerHTML,/Calendar/);
   session.labels={project:"Other",saved:"Chosen"};
   replies.lessonList={treeLabel:"123456789abc",value:{items:[],more:false,withheld:3,full:false,totals:{pending:0,saved:12345}}};
   replies.projectDirectory={automatic:[],incomplete:false};
   await visit("view",6);
   assert.match(dir.innerHTML,/No projects with capture enabled/);
   assert.match(counts.innerHTML,/For review.*>0<.*Saved.*>12,345</s);
   assert.match(screenRoot.innerHTML,/Other.*0 on this page.*3 items withheld/s);
   assert.doesNotMatch(screenRoot.innerHTML,/No saved lessons|No suggestions for review/);
   replies.projectDirectory=undefined;
   replies.refresh={...session,generation:2};
   replies.lessonList={state:"learning-off"};
   await visit("refresh");
   assert.match(dir.innerHTML,/Refresh to try again/);
   assert.match(counts.innerHTML,/For review.*—.*Saved.*—/s);
   assert.match(screenRoot.innerHTML,/Learning is off/);
   assert.doesNotMatch(screenRoot.innerHTML,/on this page/);
 `,
  );
});
test("leaving Lessons discards an unfinished directory before any inbox request", async (t) => {
  await interact(
    t,
    `
   await settle();
   session.labels.saved="Chosen";
   const pending=hold("projectDirectory");
   const reading=visit("view",6);
   await settle();
   await visit("view",4);
   pending.resolve({automatic:[{name:"Stale",value:{totals:{total:0}}}]});
   await reading;
   assert.doesNotMatch($("lesson-directory").innerHTML,/Stale/);
   assert.ok(!calls.some(c=>c.action==="lessonList"));
   assert.match(screenRoot.innerHTML,/Connections/);
 `,
  );
});

test("checkout totals clear immediately and never attach to matching directory names or late results", async (t) => {
  await interact(
    t,
    `
    await settle();
    session.labels.saved="Chosen";
    replies.projectDirectory={automatic:[{name:"Calendar"},{name:"Calendar"}]};
    const inbox={treeLabel:"123456789abc",value:{items:[],more:false,withheld:0,full:false,totals:{pending:0,saved:28}}};
    replies.lessonList=inbox;
    await visit("view",6);
    const counts=$("lesson-totals");
    assert.match(counts.innerHTML,/Saved.*>28</s);
    assert.doesNotMatch($("lesson-directory").innerHTML,/28|For review|Saved/);
    const pending=hold("lessonList");
    const stale=visit("refresh");
    assert.doesNotMatch(counts.innerHTML,/28/);
    await settle();
    replies.close={labels:{},generation:3};
    await visit("close",6);
    pending.resolve(inbox);
    await stale;
    assert.match(counts.innerHTML,/For review.*—.*Saved.*—/s);
    await visit("view",0);
    assert.equal(counts.hidden,true);
    assert.equal(counts.innerHTML,"");
  `,
  );
});

test("remembered totals stay separate from capture and expire on navigation", async (t) => {
  await interact(
    t,
    `
    await settle();
    const entry = {name:"<Calendar>",folder:"A&B"};
    session.labels = {};
    session.remembered = [entry,entry];
    replies.projectDirectory={automatic:[{name:"<Calendar>"}]};
    const region = $("remembered-list");
    for (let i=0;i<2;i++) {
      const row = $("pair-"+i);
      row.cells = [{},{},{}];
      const button = {}, status = {};
      row.querySelector = s=>s==="button"?button:status;
    }
    replies.rememberedCount = {totals:{pending:0,saved:12500}};
    await visit("view",0);
    await settle();
    assert.doesNotMatch(region.innerHTML,/pair-forget|<Calendar>/);
    assert.match(region.innerHTML,/pair-open-0/);
    assert.match(region.innerHTML,/&lt;Calendar&gt;.*A&amp;B/s);
    assert.equal($("pair-0").cells[1].textContent,"0");
    assert.equal($("pair-1").cells[2].textContent,"12,500");
    assert.deepEqual(calls.slice(-2),[0,1].map(index=>({action:"rememberedCount",generation:1,index})));
    replies.rememberedCount = {state:"unavailable"};
    await visit("view",6);
    await settle();
    assert.match(region.innerHTML,/pair-open-0.*pair-more-1.*id="pair-info-1" hidden.*pair-forget-1/s);
    assert.doesNotMatch(screenRoot.innerHTML,/lesson-welcome|By project/);
    assert.equal($("lesson-totals").hidden,true);
    assert.match($("lesson-directory").innerHTML,/<div id="capture-list">/);
    const more=Object.assign(node("more"),{dataset:{action:"pair-more-1"}});
    $("pair-info-1").hidden=true;
    const before=calls.length;
    await pairAction(more);
    assert.equal($("pair-info-1").hidden,false);
    assert.equal(more["aria-expanded"],"true");
    assert.equal(calls.length,before);
    assert.equal($("pair-0").cells[1].textContent,"—");
    assert.equal($("pair-0").querySelector("button").disabled,true);
    assert.equal($("pair-1").cells[2].textContent,"—");
    assert.doesNotMatch($("lesson-directory").innerHTML,/pair-open/);
    assert.ok(!calls.some(c=>c.action==="lessonList"));
    const waiting = hold("rememberedCount");
    await visit("view",0);
    const n = calls.length;
    await visit("view",4);
    waiting.resolve({totals:{pending:30,saved:100}});
    await settle();
    assert.equal($("pair-0").cells[1].textContent,"—");
    assert.ok(!calls.slice(n).some(c=>c.action==="rememberedCount"));
  `,
  );
});

test("duplicate project rows open their own aggregate and history never selects a checkout", async (t) => {
  await interact(
    t,
    `
    await settle();
    session.labels = {};
    const totals = total => ({totals:{total, prompt:total, tool:0, stop:0, checkpoint:0}, skipped:0});
    replies.projectTotals = {automatic:[{name:"<A>",value:totals(8)},{name:"<A>",value:totals(23)}],value:[]};
    await visit("view",0);
    screenRoot.parentElement.scrollTop = 83;
    const button = {dataset:{action:"overview-automatic-1"}};
    $("lesson-directory").contains = () => false;
    await inspectProject(button.dataset.action,button);
    assert.equal(page,7);
    assert.match(screenRoot.innerHTML,/&lt;A&gt; · 2.*23 on file/s);
    assert.match($("trail").innerHTML,/Projects.*&lt;A&gt; · 2/);
    await moveDashboard(false);
    assert.equal(page,0);
    assert.equal(screenRoot.parentElement.scrollTop,83);
    await moveDashboard(true);
    assert.equal(page,7);
    assert.match(screenRoot.innerHTML,/23 on file/);
    await moveDashboard(false);
    await visit("view",4);
    await moveDashboard(true);
    assert.equal(page,4);
    assert.ok(!calls.some(c=>["project","saved","openRemembered","lessonList"].includes(c.action)));
    replies.close={labels:{},generation:5};
    await visit("close",6);
    assert.equal(pastViews.length,0);
    assert.equal(futureViews.length,0);
  `,
  );
});

test("wide tables keep horizontal gestures until the corresponding edge", async (t) => {
  await interact(
    t,
    `
    await settle();
    const room = scrollLeft => panRoom({scrollLeft, scrollWidth:1100, clientWidth:800});
    assert.deepEqual(room(0), [false,true]);
    assert.deepEqual(room(30), [true,true]);
    assert.deepEqual(room(300), [true,false]);
    assert.deepEqual(panRoom(null), [false,false]);
  `,
  );
});

test("a failed comparison updates the breadcrumb and keeps a route back", async (t) => {
  await interact(
    t,
    `
    await settle();
    await visit("view",0);
    const read = hold("projectClients");
    const opening = visit("view",4);
    await settle();
    read.reject(Error("private"));
    await opening;
    assert.match(screenRoot.innerHTML,/Couldn’t load this view/);
    assert.match($("trail").innerHTML,/Connections.*By project/);
    await moveDashboard(false);
    assert.equal(page,0);
  `,
  );
});

test("private details and refreshed aggregates never create duplicate swipe destinations", async (t) => {
  await interact(
    t,
    `
    await settle();
    session.labels.saved = "Approved";
    replies.catalog = {value:["Calendar review"]};
    replies.handoff = {value:{savedAt:1000,done:{},checked:{},blocked:{},next:"Review",warnings:[]}};
    await visit("view", 1);
    await visit("task", 1, 0);
    assert.ok(snapshot.detail);
    await moveDashboard(false);
    assert.equal(page,1);
    assert.equal(futureViews.length,0);
    await moveDashboard(true);
    await moveDashboard(false);
    assert.equal(page,0);
    assert.equal(calls.filter(c=>c.action==="handoff").length,1);
    await visit("view",4);
    await visit("view",0);
    await visit("view",7,undefined,undefined,{origin:0,item:{name:"Demo"},asOf:1000});
    await visit("refresh");
    assert.equal(page,0);
    await moveDashboard(false);
    assert.equal(page,4);
  `,
  );
});

test("an interrupted comparison keeps the earlier page scroll position", async (t) => {
  await interact(
    t,
    `
    await settle();
    screenRoot.parentElement.scrollTop = 87;
    const delayed = hold("projectClients");
    const opening = visit("view",4);
    await settle();
    screenRoot.parentElement.scrollTop = 0;
    await visit("view",1);
    delayed.resolve({value:[]});
    await opening;
    await moveDashboard(false);
    assert.equal(page,0);
    assert.equal(screenRoot.parentElement.scrollTop,87);
  `,
  );
});

test("refresh during a page switch preserves both directions and the original scroll", async (t) => {
  await interact(
    t,
    `
    await settle();
    screenRoot.parentElement.scrollTop = 73;
    const first = hold("projectClients");
    const switchPage = visit("view",4);
    await settle();
    replies.projectClients = {value:[]};
    await visit("refresh");
    first.resolve({value:[]});
    await switchPage;
    assert.equal(page,4);
    const list = hold("projectTotals");
    const back = moveDashboard(false);
    await settle();
    assert.equal(page,0);
    const refresh = visit("refresh");
    list.resolve({value:[]});
    await Promise.all([back,refresh]);
    assert.equal(screenRoot.parentElement.scrollTop,73);
    await moveDashboard(true);
    assert.equal(page,4);
  `,
  );
});
