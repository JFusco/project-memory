import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const web = "scripts/mac/dashboard/Web/";
const source = [
  "components",
  "transitions",
  "pages",
  "activity",
  "loading",
  "lesson-patterns",
  "lessons",
  "inbox",
  "lesson-actions",
  "lesson-section",
  "navigation",
]
  .map((part) => readFileSync(web + part + ".js", "utf8"))
  .join("\n");

// Controlled layout and bridge replies. WebKit checks painting and row timing.
async function dashboard() {
  const app = runInNewContext(`
    const callbacks = {}, motions = [], replies = [];
    const timers = new Set();
    const setTimeout = fn => {timers.add(fn); return fn;}, clearTimeout = fn => timers.delete(fn);
    const preference = { matches:false, addEventListener(_, fn) {callbacks.reduce=fn} };
    const matchMedia = () => preference;
    class Element {
      style = {}; shift = 0; children = [];
      classList = {toggle: (_, current) => this.current = current};
      setAttribute() {} removeAttribute() {}
      querySelectorAll() {return []} querySelector() {return null}
      append(child) {child.remove(); child.parentElement = this; this.children.push(child)}
      remove() {
        const parent = this.parentElement;
        if (parent) parent.children.splice(parent.children.indexOf(this), 1);
        this.parentElement = null;
      }
      get firstElementChild() {return this.children[0] ?? null}
      replaceChildren() {for (const el of [...this.children]) el.remove()}
      set innerHTML(html) {
        this.replaceChildren();
        this.append(Object.assign(new Element(), {html, top:65, clientHeight:900}));
      }
      getBoundingClientRect() {
        const top = (this.top ?? ((this.parentElement?.getBoundingClientRect().top ?? 0) + (parseFloat(this.style.top) || 0))) + this.shift;
        const height = this.clientHeight ?? 40;
        return {top, left:0, bottom:top+height, right:160, height, width:this.parentElement ? 160 : 0};
      }
      animate(frames, options) {
        const pending = Promise.withResolvers();
        const motion = { el:this, frames, options, finished:pending.promise, end:pending.resolve,
          cancel(){this.el.shift=0;this.cancelled=true;pending.reject(new Error("cancelled"))} };
        motions.push(motion);
        return motion;
      }
    }
    const buttons=[6,1,2].map((id,i)=>Object.assign(new Element(),{dataset:{action:String(id)},top:40*i}));
    const nav = new Element(), root = new Element(), workspace = new Element();
    nav.querySelectorAll=()=>buttons;
    nav.querySelector=()=>buttons.find(b=>b.current);
    const port = Object.assign(new Element(), {top:40, clientHeight:640});
    workspace.append(port);
    port.append(root);
    const nodes = {side:nav, screen:root, workspace};
    const layers = () => workspace.children.filter(el=>el.className==="departure");
    const layer = () => layers()[0];
    const document = {body:{classList:{contains:()=>false}},hidden:false, createElement:()=>new Element(),
      querySelector:selector=>selector===".brand"?new Element():selector==="#workspace > .departure"?layer():null,
      getElementById:id=>nodes[id]??=new Element(), addEventListener(name, fn){callbacks[name]=fn}};
    const window = {webkit:{messageHandlers:{dashboard:{postMessage({action}){
      if(action==="lessonSection") return {};
      const response=Promise.withResolvers();
      replies.push(response);
      return response.promise;
    }}}}};
    ${source}
    const effect = el => motions.findLast(m=>m.el===el);
    ;({ motions, root, visit, layer, layers,
      entry:()=>effect(root.firstElementChild),
      exit:()=>effect(layer()?.firstElementChild),
      marker:()=>motions.findLast(m=>m.el.className==="glide"),
      hadExit:()=>motions.some(m=>m.el.className==="departure-surface"),
      current:()=>buttons.find(b=>b.current).dataset.action,
      open:id=>visit("view",id),
      finish:(i,labels={})=>replies[i].resolve({generation:i,labels}),
      reject:i=>replies[i].reject(new Error("read failed")),
      reduce(){preference.matches=true; callbacks.reduce()}
    })
    `);
  app.finish(0);
  await new Promise<void>((resolve) => setImmediate(resolve));
  return app;
}

const y = (px: number) => "translateY(" + px + "px)";

test("a delayed page cannot move the highlight or reverse the last visible direction", async () => {
  const app = await dashboard();
  const slow = app.open(2);
  assert.equal(app.current(), "2");
  assert.equal(app.root.firstElementChild, null);
  const first = app.marker();
  assert.equal(first.frames.transform[0], "translateY(-80px)");
  // Reverse while the glide is between rows, 52px below Lessons.
  first.el.shift = -28;
  const departure = app.exit();
  departure.el.shift = 185;
  const fast = app.open(1);
  const second = app.marker();
  assert.equal(first.cancelled, true);
  assert.equal(second.el, first.el);
  assert.equal(second.frames.transform[0], "translateY(12px)");
  assert.equal(app.current(), "1");
  const exit = app.exit();
  await assert.rejects(departure.finished);
  assert.equal(app.layers().length, 1);
  assert.equal(exit.el, departure.el);
  assert.deepEqual([...exit.frames.transform], [y(185), y(640)]);
  app.finish(2);
  await fast;
  const sheet = app.root.firstElementChild;
  assert.equal(app.entry().frames.transform[0], "translateY(-640px)");
  const count = app.motions.length;
  app.finish(1);
  await slow;
  assert.equal(app.current(), "1");
  assert.equal(app.root.firstElementChild, sheet);
  assert.equal(app.motions.length, count);
  assert.equal(app.layers().length, 1);
  exit.end();
  await exit.finished;
  assert.equal(app.layer(), undefined);
});

test("returning to the displayed page reverses a pending departure", async () => {
  const app = await dashboard();
  const slow = app.open(1);
  assert.equal(app.root.firstElementChild, null);
  const departure = app.exit();
  departure.el.shift = 245;
  const back = app.open(6);
  const exit = app.exit();
  await assert.rejects(departure.finished);
  assert.equal(app.layers().length, 1);
  assert.equal(exit.el, departure.el);
  assert.deepEqual([...exit.frames.transform], [y(245), y(0)]);
  app.finish(2);
  await back;
  const sheet = app.root.firstElementChild;
  app.finish(1);
  await slow;
  assert.equal(app.current(), "6");
  assert.equal(app.root.firstElementChild, sheet);
  assert.equal(app.layers().length, 1);
  exit.end();
  await exit.finished;
  assert.equal(app.layer(), undefined);
});

test("main screens travel one viewport in sidebar order, including a mid-slide reversal", async () => {
  const app = await dashboard();
  for (const [i, id, distance, from] of [
    [1, 2, 640, 0],
    [2, 6, -640, -185],
    [3, 1, 640, 0],
    [4, 6, -640, 0],
    [5, 1, 640, 0],
    [6, 2, 640, 0],
  ]) {
    app.root.firstElementChild.shift = from;
    const pending = app.open(id);
    const exit = app.exit();
    assert.deepEqual([...exit.frames.transform], [y(from), y(distance)]);
    assert.deepEqual([...exit.frames.opacity], [1, 0.8]);
    app.finish(i);
    await pending;
    const entry = app.entry();
    assert.deepEqual([...entry.frames.transform], [y(-distance), y(0)]);
    assert.deepEqual([...entry.frames.opacity], [0.8, 1]);
    for (const { options } of [entry, exit]) {
      assert.equal(options.duration, 260);
      const curve = options.easing.replaceAll(" ", "");
      assert.equal(curve, "cubic-bezier(0.25,0.75,0.3,1)");
    }
    exit.end();
    await exit.finished;
    assert.equal(app.layer(), undefined);
  }
});

test("first load, choosing a project and closing it use short entries without exits", async () => {
  const app = await dashboard();
  function short(page: string, start: number) {
    assert.equal(app.current(), page);
    assert.equal(app.entry().frames.transform[0], y(start));
    assert.equal(app.entry().options.duration, 200);
    assert.deepEqual([...app.entry().frames.opacity], [0.5, 1]);
    assert.equal(app.layer(), undefined);
  }
  short("6", -12);
  const choose = app.visit("project");
  app.finish(1, { project: "Calendar" });
  await choose;
  assert.match(app.root.firstElementChild.html, /Calendar/);
  short("6", -12);
  const close = app.visit("close", 6);
  app.finish(2);
  await close;
  short("6", -12);
  assert.equal(app.hadExit(), false);
});

for (const reason of ["rejected read", "reduced motion"]) {
  test(reason + " stops motion without a new entry", async () => {
    const app = await dashboard();
    const slow = app.open(2);
    const departure = app.exit();
    departure.el.shift = 185;
    const pending = app.open(1);
    const marker = app.marker(),
      exit = app.exit();
    await assert.rejects(departure.finished);
    assert.equal(app.layers().length, 1);
    const count = app.motions.length;
    if (reason === "rejected read") app.reject(2);
    else {
      app.reduce();
      assert.equal(app.layer(), undefined);
      app.finish(2);
    }
    await pending;
    app.finish(1);
    await slow;
    assert.equal(exit.cancelled, true);
    assert.equal(marker.cancelled, true);
    assert.equal(app.current(), "1");
    assert.equal(app.layer(), undefined);
    assert.equal(app.motions.length, count);
    const message =
      reason === "rejected read" ? /Couldn’t load this view/ : /Open a project/;
    assert.match(app.root.firstElementChild.html, message);
  });
}
