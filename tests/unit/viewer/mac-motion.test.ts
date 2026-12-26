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
  "lesson-directory",
  "lesson-section",
  "clients",
  "projects",
  "matrix",
  "project-detail",
  "journey",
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
      if(action==="projectTotals" || action==="projectClients" || action==="projectDirectory") return {value:[]};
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

test("startup and interrupted navigation fade in place and discard stale content", async () => {
  const app = await dashboard();
  const first = app.entry();
  assert.deepEqual([...first.frames.opacity], [0, 1]);
  assert.equal(first.frames.transform, undefined);
  const slow = app.open(6);
  assert.equal(first.cancelled, true);
  assert.equal(app.root.firstElementChild, null);
  assert.equal(app.current(), "6");
  const last = app.open(1);
  app.finish(2);
  await last;
  const latest = app.entry();
  app.finish(1);
  await slow;
  assert.equal(app.entry(), latest);
  assert.equal(app.current(), "1");
  assert.equal(app.hadExit(), false);
  assert.match(app.root.firstElementChild.html, /Saved tasks/);
  assert.equal(latest.frames.transform, undefined);
});

test("reduced motion cancels a running intro and skips subsequent entries", async () => {
  const app = await dashboard();
  const first = app.entry();
  app.reduce();
  assert.equal(first.cancelled, true);
  const next = app.open(2);
  app.finish(1);
  await next;
  assert.match(app.root.firstElementChild.html, /Client access/);
  assert.equal(app.entry(), undefined);
});

test("pick, close and failure discard outgoing private text and introduce the new view", async () => {
  const app = await dashboard();
  for (const [action, expected] of [
    ["project", "Calendar"],
    ["close", "Lessons"],
    ["refresh", "Couldn’t load this view"],
  ]) {
    const index = app.motions.length;
    const pending = app.visit(action, 6);
    assert.equal(app.root.firstElementChild, null);
    if (action === "refresh") app.reject(index);
    else app.finish(index, action === "project" ? { project: "Calendar" } : {});
    await pending;
    assert.match(app.root.firstElementChild.html, new RegExp(expected));
    assert.deepEqual([...app.entry().frames.opacity], [0, 1]);
    assert.equal(app.layer(), undefined);
  }
});
