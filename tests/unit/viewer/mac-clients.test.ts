import { test } from "node:test";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const web = "scripts/mac/dashboard/Web/";
const source = [
  "components",
  "pages",
  "clients",
  "client-details",
  "add-client",
]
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
  assert.equal(ui.search("test a connection"), "claude,codex");
  assert.equal(ui.search("lm studio"), "codex,lm-studio");
  assert.equal(ui.search("Google"), "gemini");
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
  assert.equal(selected.match(/>Setup<\/button>/g)?.length, 1);
  assert.doesNotMatch(selected, /Gemini|LM Studio|Connected|Online/);
});
test("each supported Terminal app shows its own sample and exit path", () => {
  const ui = sample();
  const claude = ui.clientDetails("claude");
  assert.match(
    claude,
    /'\/Applications\/Project Memory\.app\/Contents\/Resources\/check-claude\.command'/,
  );
  assert.match(claude, /\/mcp.*project_memory_baseline/);
  assert.match(claude, /Control-C twice/);
  assert.match(claude, /recording and autosave off/);
  assert.doesNotMatch(claude, /check-codex/);
  const codex = ui.clientDetails("codex");
  assert.match(
    codex,
    /'\/Applications\/Project Memory\.app\/Contents\/Resources\/check-codex\.command'/,
  );
  assert.match(codex, /0\.177\.3.*npm/);
  assert.match(codex, /no model and won’t open your projects/);
  assert.match(codex, /baseline in an empty project/);
  assert.match(codex, /Codex CLI found the sample tool and disconnected\./);
  assert.match(codex, /Control-C to cancel/);
  assert.match(codex, /Ollama and LM Studio/);
  assert.match(codex, /recording and autosave off/);
  assert.doesNotMatch(codex, /check-claude|\/mcp|Connected|isn’t available/);
  for (const id of ui.search("").split(",")) {
    const detail = ui.clientDetails(id);
    assert.match(detail, /data-action="client-back"/);
    assert.match(detail, /data-action="client-done"/);
    if (id !== "claude" && id !== "codex")
      assert.doesNotMatch(
        detail,
        /check-(claude|codex)|id="client-command"|Connected/,
      );
  }
  assert.match(ui.clientDetails("gemini"), /Local connection unavailable/);
});

test("cancelling project selection preserves client search and details", async () => {
  await runInNewContext(
    `
    const node = () => ({focus(){},setAttribute(){},querySelectorAll:()=>[]});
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
    const document = {getElementById: id => ["client-search","no-apps","client-command"].includes(id)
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
    ${readFileSync(web + "navigation.js", "utf8")}
    (async () => {
      for (const [id, name] of [["claude", "Claude Code"], ["codex", "Codex CLI"]]) {
        for (const selected of [false,true]) {
          selection = selected ? {project:"Calendar",saved:"Saved",activity:"Activity"} : {};
          choose = false;
          await visit("view",2);
          const previous = snapshot;
          showApps("ollama");
          const list = screen.firstElementChild;
          await visit("project");
          assert.equal(screen.firstElementChild,list);
          assert.equal($("client-search").value,"ollama");
          assert.equal(list.actions["client-gemini"].hidden,true);
          showClient(id);
          const detail = screen.firstElementChild;
          await visit("project");
          assert.equal(screen.firstElementChild,detail);
          assert.ok(detail.html.includes(name));
          assert.equal(snapshot,previous);
          detail.actions["client-back"].onclick({stopPropagation(){}});
          assert.equal($("client-search").value,"ollama");
          showClient(id);
          choose = true;
          await visit("project");
          assert.match(screen.firstElementChild.html,/<h1[^>]*>Setup<\\/h1>/);
          assert.equal(labels.project,"Reminders");
          assert.equal(labels.saved,undefined);
          assert.equal(labels.activity,undefined);
          assert.equal($("client-command"),undefined);
          assert.equal($("client-search"),undefined);
        }
      }
    })()
    `,
    { assert },
  );
});

test("both packaged checks refuse flags and noninteractive use", () => {
  for (const id of ["claude", "codex"]) {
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
