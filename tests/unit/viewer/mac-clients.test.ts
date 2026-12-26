import { test } from "node:test";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const web = "scripts/mac/dashboard/Web/";
const page = [
  "components",
  "pages",
  "clients",
  "connection-diagnostics",
  "installation",
];
const source = [...page, "client-details", "add-client"]
  .map((name) => readFileSync(web + name + ".js", "utf8"))
  .join("\n");

function sample() {
  return runInNewContext(`
    const document = {addEventListener(){}};
    const labels = {};
    ${source}
    ;({
      entries: Array.from(clients.keys()),
      search: words => Array.from(appNames.keys()).filter(k=>matchesApp(k,words)).join(","),
      clientDetails, welcome, clientList, connections
    })
  `);
}
test("the app chooser works without project reads or adding recipients", () => {
  const ui = sample();
  assert.match(ui.welcome(2), /data-action="add-client"/);
  assert.match(ui.welcome(2), /Choose project/);
  assert.match(ui.clientList(), /Gemini for Mac/);
  assert.equal(ui.search("  OLlama "), "claude,codex");
  assert.equal(ui.search("test a connection"), "claude,codex,grok");
  assert.equal(ui.search("xAI"), "grok,grok-build");
  assert.equal(ui.search("Grok CLI"), "grok");
  assert.equal(ui.search("Grok Build"), "grok-build");
  assert.equal(ui.search("lm studio"), "codex,lm-studio");
  assert.equal(ui.search("Google"), "gemini");
  assert.equal(ui.search("code editor"), "cursor");
  assert.equal(
    ui.search("check installation"),
    "codex-desktop,cursor,grok-build",
  );
  assert.equal(ui.search("ChatGPT"), "codex-desktop");
  assert.equal(ui.search("Reviewed saves"), "codex-desktop");
  assert.equal(ui.search("agents window"), "grok-build");
  assert.equal(ui.search("open source"), "claude,codex,lm-studio");
  assert.equal(ui.search("<script>"), "");
  assert.equal(
    ui.entries.join(","),
    "claude,codex,codex-desktop,cursor,grok,grok-build",
  );
  const missing = { state: "missing" };
  const selected = ui.connections({
    permissions: missing,
    clientActivity: missing,
  });
  assert.match(selected, /data-action="add-client"/);
  assert.equal(selected.match(/data-action="3"/g)?.length, 1);
  assert.match(
    selected,
    /Choose a saved tasks folder to check lesson connections/,
  );
  assert.doesNotMatch(
    selected,
    /No pending draft|Not approved|Gemini|LM Studio|Connected|Online/,
  );
});
test("each supported Terminal app shows its own sample and exit path", () => {
  const ui = sample();
  const claude = ui.clientDetails("claude");
  assert.match(claude, /\/mcp.*project_memory_baseline/);
  assert.match(claude, /Control-C twice/);
  assert.match(claude, /recording and autosave off/);
  const codex = ui.clientDetails("codex");
  assert.match(codex, /0\.177\.3.*npm/);
  assert.match(codex, /Codex CLI found the sample tool and disconnected\./);
  assert.match(codex, /Ollama and LM Studio/);
  assert.match(codex, /recording and autosave off/);
  const grok = ui.clientDetails("grok");
  assert.match(grok, /2\.0\.25 at ~\/\.grok\/bin\/grok/);
  assert.match(grok, /Grok CLI found the sample tool and disconnected\./);
  assert.match(grok, /Grok Build/);
  assert.match(grok, /Recording stays off.*Autosave stays off/);
  for (const detail of [codex, grok]) {
    assert.match(detail, /no model and won’t open your projects/);
    assert.match(detail, /baseline in an empty project/);
    assert.match(detail, /Control-C to cancel/);
    assert.doesNotMatch(detail, /\/mcp|Connected|isn’t available/);
  }
  for (const id of ui.search("").split(",")) {
    const detail = ui.clientDetails(id);
    assert.match(detail, /data-action="client-back"/);
    assert.match(detail, /data-action="client-done"/);
    if (["claude", "codex", "grok"].includes(id)) {
      const file = "check-" + id + ".command";
      assert.ok(
        detail.includes(
          "'/Applications/Project Memory.app/Contents/Resources/" + file + "'",
        ),
      );
      assert.deepEqual(detail.match(/check-[a-z]+\.command/g), [file]);
    } else assert.doesNotMatch(detail, /check-|id="client-command"|Connected/);
  }
  assert.match(ui.clientDetails("gemini"), /Local connection unavailable/);
});

test("cancelling project selection preserves client search and details", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  await runInNewContext(
    `
    const node = () => ({focus(){},setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];},querySelector:()=>null,querySelectorAll:()=>[]});
    const screen = {
      ...node(), parentElement: {},
      set innerHTML(html) {
        const ids = Object.fromEntries(Array.from(html.matchAll(/id="([^"]+)"/g), m => [m[1],node()]));
        const actions = Object.fromEntries(Array.from(html.matchAll(/data-action="([^"]+)"/g), m => [m[1],{...node(),dataset:{action:m[1]}}]));
        this.firstElementChild = { html, ids, actions };
      },
      replaceChildren(sheet) { this.firstElementChild = sheet; },
      querySelector(selector) { return this.firstElementChild?.actions[selector.match(/data-action="([^"]+)"/)?.[1]] || null; },
      querySelectorAll() { return Object.values(this.firstElementChild?.actions || {}).filter(b => appNames.has(b.dataset.action.slice(7))); }
    };
    const nodes = { screen };
    const document = {body:{classList:{contains:()=>false}},getElementById: id => ["client-search","no-apps","client-command"].includes(id)
      ? screen.firstElementChild?.ids[id] : nodes[id] ??= node(), querySelector:node, addEventListener(){}};
    const takePosition = () => null, showMotion = () => {}, stopMotion = () => {};
    const initial = () => ({}); let activity;
    let selection = {}, choose = false;
    const postMessage = ({action}) => {
      if (action === "permissions" || action === "clientActivity") return {state:"missing"};
      if (action === "project" && choose) selection = {project:"Reminders"};
      return {labels:selection,generation:1,cancelled:action === "project" && !choose};
    };
    const window = {webkit:{messageHandlers:{dashboard:{postMessage}}}};
    ${source}
    ${readFileSync(web + "loading.js", "utf8")}
    ${["lesson-directory", "lesson-section", "lesson-actions", "inbox", "project-detail", "journey", "navigation"].map((name) => readFileSync(web + name + ".js", "utf8")).join("\n")}
    async function cancelPicker() {
      const selecting = visit("project");
      tick(500);
      assert.equal($("loading").hidden, true);
      assert.equal(screen["aria-busy"], undefined);
      await selecting;
      assert.equal($("privacy").textContent, "Read only");
      assert.equal($("loading").hidden, true);
      assert.equal(screen["aria-busy"], undefined);
    }
    (async () => {
      for (const [id, name, filter] of [["claude", "Claude Code", "ollama"], ["codex", "Codex CLI", "ollama"], ["codex-desktop", "Codex Desktop", "ChatGPT"], ["grok", "Grok CLI", "xAI"], ["cursor", "Cursor", "IDE"], ["grok-build", "Grok Build", "Agents Window"]]) {
        for (const selected of [false,true]) {
          selection = selected ? {project:"Calendar",saved:"Saved",activity:"Activity"} : {};
          choose = false;
          await visit("view",2);
          const previous = snapshot;
          showApps(filter);
          const list = screen.firstElementChild;
          await cancelPicker();
          assert.equal(screen.firstElementChild,list);
          assert.equal($("client-search").value,filter);
          assert.equal(list.actions["client-gemini"].hidden,true);
          assert.equal(list.actions["client-" + id].hidden,false);
          showClient(id);
          const detail = screen.firstElementChild;
          await cancelPicker();
          assert.equal(screen.firstElementChild,detail);
          assert.ok(detail.html.includes(name));
          assert.equal(snapshot,previous);
          detail.actions["client-back"].onclick({stopPropagation(){}});
          assert.equal($("client-search").value,filter);
          showClient(id);
          choose = true;
          await visit("project");
          assert.match(screen.firstElementChild.html,/<h1[^>]*>Lessons<\\/h1>/);
          assert.equal(labels.project,"Reminders");
          assert.equal(labels.saved,undefined);
          assert.equal(labels.activity,undefined);
          assert.equal($("client-command"),undefined);
          assert.equal($("client-search"),undefined);
        }
      }
    })()
    `,
    {
      assert,
      setTimeout,
      clearTimeout,
      tick: (ms: number) => t.mock.timers.tick(ms),
    },
  );
});

test("packaged checks refuse flags and noninteractive use", () => {
  for (const id of ["claude", "codex", "grok"]) {
    for (const args of [[], ["--project"]]) {
      const file = "scripts/mac/dashboard/check-" + id + ".command";
      const result = spawnSync("/bin/sh", [file, ...args], {
        encoding: "utf8",
      });
      assert.equal(result.status, 1);
      assert.match(result.stderr, /by itself in Terminal/);
    }
  }
});
