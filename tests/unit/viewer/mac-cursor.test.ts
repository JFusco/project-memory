import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setImmediate } from "node:timers/promises";
import { runInNewContext } from "node:vm";

const web = "scripts/mac/dashboard/Web/";
const page = ["components", "pages", "clients"];
const source = [...page, "client-details", "add-client", "navigation"]
  .map((name) => readFileSync(web + name + ".js", "utf8"))
  .join("\n");

async function editor(id: string) {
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
    const node = () => ({focus(){},setAttribute(){},querySelectorAll:()=>[]});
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
    const document = {getElementById: id => /^(client-|cursor-|grok-build-|no-apps)/.test(id)
      ? screen.firstElementChild?.ids[id] : nodes[id] ??= node(), querySelector:node, addEventListener(){}};
    const takePosition = () => null, showMotion = () => {}, stopMotion = () => {};
    const initial = () => ({}); let activity;
    const window = {webkit:{messageHandlers:{dashboard:{postMessage}}}};
    ${source}
    ;({
      visit, click:clientAction, check:()=>clientAction(id+"-check"),
      open(){ clientAction("add-client"); clientAction("client-" + id); },
      back(){ screen.firstElementChild.buttons["client-back"].onclick({stopPropagation(){}}); },
      result:()=>($("cursor-result") || $("grok-build-result"))?.textContent,
      busy:()=>screen.firstElementChild.buttons[id+"-check"]?.ariaDisabled === "true",
      html:()=>screen.firstElementChild.html,
      invalidate(){ generation++; }
    })
  `,
    { postMessage, id },
  );
  await ui.visit("view", 2);
  ui.open();
  return { ui, calls, pending };
}

for (const id of ["cursor", "grok-build"]) {
  const build = id === "grok-build";
  const action = build ? "grokBuildInstallation" : "cursorInstallation";
  const found = build ? "Grok Build launcher found" : "Cursor 3.35.11 found";
  const missing = "Cursor wasn’t found in Applications";
  test(id + " checks installation only on explicit request", async () => {
    const { ui, calls, pending } = await editor(id);
    assert.deepEqual(calls, [{ action: "view" }, { action: "view" }]);
    const html = ui.html();
    assert.ok(html.includes(`data-action="${id}-check">Check installation`));
    assert.ok(html.includes('id="' + id + '-result" role="status"'));
    assert.match(html, /Cursor 3\.35\.11 in Applications/);
    assert.match(html, /local project folder/);
    if (build) {
      assert.match(html, /This Mac.*Remote workspaces.*cloud/);
      assert.match(html, /Available Tools.*Global settings/);
    } else
      assert.match(html, /Global settings can still apply in a new folder/);
    assert.match(html, /Agents Window/);
    assert.match(html, /approved review.*Show tasks.*Cancel/);
    assert.match(html, /No connection tested/);
    assert.match(html, /no project access.*recording and autosave/);
    assert.doesNotMatch(html, /found|href|client-command|Connected|\.command/);
    ui.check();
    ui.check();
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
    const { ui, pending } = await editor(id);
    const unknown = build
      ? "Couldn’t verify the Grok Build launcher"
      : "Couldn’t verify Cursor 3.35.11";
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
    const { ui, pending, calls } = await editor(id);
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
    const exits = ["back", "swap", "done", "refresh", "view", "generation"];
    for (const leave of exits) {
      const { ui, pending } = await editor(id);
      ui.check();
      if (leave === "back" || leave === "swap") {
        ui.back();
        const other = build ? "cursor" : "grok-build";
        const target = leave === "back" ? id : other;
        ui.click("client-" + target);
        assert.ok(ui.html().includes('id="' + target + '-result"'));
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
