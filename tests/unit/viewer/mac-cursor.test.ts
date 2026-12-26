import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setImmediate } from "node:timers/promises";
import { runInNewContext } from "node:vm";

const web = "scripts/mac/dashboard/Web/";
const page = ["components", "pages", "clients", "installation"];
const source = [
  ...page,
  "client-details",
  "add-client",
  "loading",
  "lesson-actions",
  "lesson-directory",
  "lesson-section",
  "project-detail",
  "journey",
  "navigation",
]
  .map((name) => readFileSync(web + name + ".js", "utf8"))
  .join("\n");

test.beforeEach((t) => {
  if ("mock" in t) t.mock.timers.enable({ apis: ["setTimeout"] });
});

async function card(id: string) {
  const calls: Record<string, unknown>[] = [];
  const pending: PromiseWithResolvers<unknown>[] = [];
  let generation = 0;
  const postMessage = (input: { action: string }) => {
    calls.push({ ...input });
    if (input.action.endsWith("Installation")) {
      const request = Promise.withResolvers<unknown>();
      pending.push(request);
      return request.promise;
    }
    const cancelled = input.action === "project";
    return { labels: {}, generation: ++generation, cancelled };
  };
  const ui = runInNewContext(
    `
    const node = () => ({focus(){},setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];},querySelector:()=>null,querySelectorAll:()=>[]});
    const screen = {
      ...node(), parentElement: {},
      set innerHTML(html) {
        const ids = Object.fromEntries(Array.from(html.matchAll(/id="([^"]+)"/g), m => [m[1],node()]));
        const buttons = Object.fromEntries(Array.from(html.matchAll(/data-action="([^"]+)"/g), m => [m[1],node()]));
        this.replaceChildren({ html, ids, buttons });
      },
      replaceChildren(sheet) {
        this.firstElementChild = sheet;
        this.changed?.();
      },
      querySelector(selector) { return this.firstElementChild?.buttons[selector.match(/data-action="([^"]+)"/)?.[1]] || null; }
    };
    class MutationObserver {
      constructor(callback) { this.callback = callback; }
      observe(parent) { parent.changed = this.callback; }
      disconnect() { delete screen.changed; }
    }
    const nodes = {screen};
    const document = {body:{classList:{contains:()=>false}},getElementById: id => /^(client-|cursor-|codex-desktop-|grok-build-|no-apps)/.test(id)
      ? screen.firstElementChild?.ids[id] : nodes[id] ??= node(), querySelector:node, addEventListener(){}};
    const takePosition = () => null, showMotion = () => {}, stopMotion = () => {};
    const initial = () => ({}); let activity;
    const window = {webkit:{messageHandlers:{dashboard:{postMessage}}}};
    ${source}
    ;({
      visit, click:clientAction, check:()=>clientAction(id+"-check"),
      open(){ clientAction("add-client"); clientAction("client-" + id); },
      back(){ screen.firstElementChild.buttons["client-back"].onclick({stopPropagation(){}}); },
      result:()=>($("cursor-result") || $("grok-build-result") || $("codex-desktop-result"))?.textContent,
      idle:()=>$("loading").hidden && !("aria-busy" in screen) && $("privacy").textContent === "Read only",
      busy:()=>screen.firstElementChild.buttons[id+"-check"]?.ariaDisabled === "true",
      html:()=>screen.firstElementChild.html,
      invalidate(){ generation++; }
    })
  `,
    { postMessage, id, setTimeout, clearTimeout },
  );
  await ui.visit("view", 2);
  ui.open();
  return { ui, calls, pending };
}

const checks = [
  ["cursor", "cursorInstallation", "Cursor 3.35.11"],
  ["grok-build", "grokBuildInstallation", "Grok Build launcher"],
  ["codex-desktop", "codexDesktopInstallation", "ChatGPT 26.1218.51550"],
];
for (const [id, action, name] of checks) {
  const build = id === "grok-build";
  const app = id === "codex-desktop" ? "ChatGPT" : "Cursor";
  const found = name + " found";
  const missing = app + " wasn’t found in Applications";
  test(id + " checks installation only on explicit request", async (t) => {
    const { ui, calls, pending } = await card(id);
    assert.deepEqual(calls, [{ action: "view" }, { action: "view" }]);
    const html = ui.html();
    assert.ok(html.includes(`data-action="${id}-check">Check installation`));
    assert.ok(html.includes('id="' + id + '-result" role="status"'));
    assert.match(html, /No connection tested/);
    assert.match(html, /no project access.*recording and autosave/);
    assert.doesNotMatch(html, /found|href|client-command|Connected|\.command/);
    ui.check();
    ui.check();
    t.mock.timers.tick(500);
    assert.equal(ui.idle(), true);
    assert.equal(ui.busy(), true);
    assert.equal(ui.result(), "Checking installation…");
    assert.deepEqual(calls.slice(2), [{ action, generation: 2 }]);
    pending[0].resolve({ state: "verified" });
    await setImmediate();
    assert.equal(ui.result(), found);
    assert.equal(ui.busy(), false);
    await ui.visit("project");
    assert.equal(ui.result(), found);
  });

  test(id + " retries after missing or invalid replies", async () => {
    const { ui, pending } = await card(id);
    const unknown = "Couldn’t verify " + (build ? "the " : "") + name;
    for (const [reply, text] of [
      [{ state: "missing" }, missing],
      [{ state: "unverified" }, unknown],
      [{ state: "verified", extra: "private" }, unknown],
      [null, unknown],
      [new Error("private"), "Check unavailable. Try again."],
    ]) {
      ui.check();
      const request = pending.shift()!;
      if (reply instanceof Error) request.reject(reply);
      else request.resolve(reply);
      await setImmediate();
      assert.equal(ui.result(), text);
      assert.equal(ui.busy(), false);
    }
  });

  test(id + " ignores replies after picker cancellation", async () => {
    const { ui, pending, calls } = await card(id);
    ui.check();
    await ui.visit("project");
    assert.equal(ui.busy(), false);
    assert.equal(ui.result(), "Check cancelled. Try again.");
    ui.check();
    assert.deepEqual(calls.at(-1), { action, generation: 3 });
    pending[0].resolve({ state: "verified" });
    await setImmediate();
    assert.equal(ui.result(), "Checking installation…");
    pending[1].resolve({ state: "missing" });
    await setImmediate();
    assert.equal(ui.result(), missing);
  });

  test(id + " discards results after navigation", async () => {
    const exits = ["done", "refresh", "view", "generation"];
    for (const leave of [...exits, ...checks.map(([target]) => target)]) {
      const { ui, pending } = await card(id);
      ui.check();
      if (!exits.includes(leave)) {
        ui.back();
        ui.click("client-" + leave);
        assert.ok(ui.html().includes('id="' + leave + '-result"'));
      } else if (leave === "generation") ui.invalidate();
      else {
        if (leave === "done") ui.click("client-done");
        else if (leave === "refresh") await ui.visit(leave);
        else {
          await ui.visit("view", 1);
          await ui.visit("view", 2);
        }
        ui.open();
      }
      const before = ui.result();
      pending[0].resolve({ state: "verified" });
      await setImmediate();
      const stale = leave === "generation";
      assert.equal(ui.result(), stale ? "Check cancelled. Try again." : before);
      assert.equal(ui.busy(), false);
    }
  });
}
