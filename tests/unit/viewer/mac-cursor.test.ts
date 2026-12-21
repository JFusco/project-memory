import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setImmediate } from "node:timers/promises";
import { runInNewContext } from "node:vm";

const web = "scripts/mac/dashboard/Web/";
const source = [
  "components",
  "pages",
  "clients",
  "client-details",
  "add-client",
  "navigation",
]
  .map((name) => readFileSync(web + name + ".js", "utf8"))
  .join("\n");

async function editor() {
  const calls: Record<string, unknown>[] = [];
  const pending: PromiseWithResolvers<unknown>[] = [];
  let generation = 0;
  const postMessage = (input: Record<string, unknown>) => {
    calls.push({ ...input });
    if (input.action === "cursorInstallation") {
      const request = Promise.withResolvers<unknown>();
      pending.push(request);
      return request.promise;
    }
    return {
      labels: {},
      generation: ++generation,
      cancelled: input.action === "project",
    };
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
    const document = {getElementById: id => /^(client-|cursor-|no-apps)/.test(id)
      ? screen.firstElementChild?.ids[id] : nodes[id] ??= node(), querySelector:node, addEventListener(){}};
    const takePosition = () => null, showMotion = () => {}, stopMotion = () => {};
    const initial = () => ({}); let activity;
    const window = {webkit:{messageHandlers:{dashboard:{postMessage}}}};
    ${source}
    ;({
      visit, click:clientAction,
      open(){ clientAction("add-client"); clientAction("client-cursor"); },
      back(){ screen.firstElementChild.buttons["client-back"].onclick({stopPropagation(){}}); },
      result:()=>$("cursor-result")?.textContent,
      busy:()=>screen.firstElementChild.buttons["cursor-check"]?.ariaDisabled === "true",
      html:()=>screen.firstElementChild.html,
      invalidate(){ generation++; }
    })
  `,
    { postMessage },
  );
  await ui.visit("view", 2);
  ui.open();
  return { ui, calls, pending };
}

test("the Cursor card checks only an installation on explicit request", async () => {
  const { ui, calls, pending } = await editor();
  assert.deepEqual(calls, [{ action: "view" }, { action: "view" }]);
  const html = ui.html();
  assert.match(html, /data-action="cursor-check">Check installation/);
  assert.match(html, /id="cursor-result" role="status"/);
  assert.match(html, /local project folder/);
  assert.match(html, /Global settings can still apply in a new folder/);
  assert.match(html, /Agents Window/);
  assert.match(html, /approved review.*Show tasks.*Cancel/);
  assert.match(html, /No connection tested/);
  assert.match(html, /no project access.*recording and autosave/);
  assert.doesNotMatch(html, /found|href|client-command|Connected|\.command/);
  ui.click("cursor-check");
  ui.click("cursor-check");
  assert.equal(ui.busy(), true);
  assert.equal(ui.result(), "Checking installation…");
  assert.deepEqual(calls.slice(2), [
    { action: "cursorInstallation", generation: 2 },
  ]);
  pending[0].resolve({ state: "verified" });
  await setImmediate();
  assert.equal(ui.result(), "Cursor 3.35.11 found");
  assert.equal(ui.busy(), false);
  await ui.visit("project");
  assert.equal(ui.result(), "Cursor 3.35.11 found");
});

test("missing, unsupported, malformed and refused replies stay retryable", async () => {
  const { ui, pending } = await editor();
  const unknown = "Couldn’t verify Cursor 3.35.11";
  for (const [reply, text] of [
    [{ state: "missing" }, "Cursor wasn’t found in Applications"],
    [{ state: "unverified" }, unknown],
    [{ state: "verified", extra: "private" }, unknown],
    [null, unknown],
    [new Error("private"), "Check unavailable. Try again."],
  ]) {
    ui.click("cursor-check");
    const request = pending.shift()!;
    if (reply instanceof Error) request.reject(reply);
    else request.resolve(reply);
    await setImmediate();
    assert.equal(ui.result(), text);
    assert.equal(ui.busy(), false);
  }
});

test("a cancelled picker releases the check and a late reply cannot overwrite a retry", async () => {
  const { ui, pending, calls } = await editor();
  ui.click("cursor-check");
  await ui.visit("project");
  assert.equal(ui.busy(), false);
  assert.equal(ui.result(), "Check cancelled. Try again.");
  ui.click("cursor-check");
  assert.deepEqual(calls.at(-1), {
    action: "cursorInstallation",
    generation: 3,
  });
  pending[0].resolve({ state: "verified" });
  await setImmediate();
  assert.equal(ui.result(), "Checking installation…");
  pending[1].resolve({ state: "missing" });
  await setImmediate();
  assert.equal(ui.result(), "Cursor wasn’t found in Applications");
});

test("Back, Done, refresh, navigation or a newer generation discard old checks", async () => {
  const exits = ["back", "client-done", "refresh", "view", "generation"];
  for (const leave of exits) {
    const { ui, pending } = await editor();
    ui.click("cursor-check");
    if (leave === "back") {
      ui.back();
      ui.click("client-cursor");
    } else if (leave === "generation") ui.invalidate();
    else {
      if (leave === "client-done") ui.click(leave);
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
    assert.equal(
      ui.result(),
      leave === "generation" ? "Check cancelled. Try again." : before,
    );
    assert.equal(ui.busy(), false);
  }
});
