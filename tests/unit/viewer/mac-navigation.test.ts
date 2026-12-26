import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const web = "scripts/mac/dashboard/Web/";
const source = [
  "components",
  "pages",
  "clients",
  "tasks",
  "activity",
  "timeline",
  "filters",
  "loading",
  "lesson-patterns",
  "lessons",
  "inbox",
  "lesson-actions",
  "lesson-directory",
  "lesson-section",
  "projects",
  "matrix",
  "project-detail",
  "journey",
  "navigation",
]
  .map((name) => readFileSync(web + name + ".js", "utf8"))
  .join("\n");

test("before choosing a project, each destination is usable and no data is read", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const calls: string[] = [];
  let pick = false,
    selected = false;
  const postMessage = ({ action }: { action: string }) => {
    calls.push(action);
    if (action === "project" && pick) selected = true;
    if (action === "close") selected = false;
    return {
      value: [],
      generation: calls.length,
      labels: selected ? { project: "Calendar" } : {},
      cancelled: action === "project" && !pick,
    };
  };
  const app = runInNewContext(
    `
    const buttons = Array.from({length:7}, (_,i)=>({
      dataset:{action:String(i)}, classList:{toggle(_name,selected){this.on=selected;}},
      setAttribute(name,value){this[name]=value;}, removeAttribute(name){delete this[name];}
    }));
    const node=()=>({parentElement:{}, setAttribute(){},removeAttribute(){},replaceChildren(){this.innerHTML="";},
      querySelectorAll:()=>buttons,querySelector:()=>null});
    const nodes={};
    const document={body:{classList:{contains:()=>false}},getElementById:(id)=>nodes[id]??=node(),querySelector:node,addEventListener(){}};
    const takePosition=()=>null,showMotion=()=>{},stopMotion=()=>{};
    const window={webkit:{messageHandlers:{dashboard:{postMessage}}}};
    ${source}
    ;({visit,buttons,filter:()=>activity,content:()=>screenRoot.innerHTML,
      picker:()=>$("picker").innerHTML})
    `,
    { postMessage, setTimeout, clearTimeout },
  );
  async function checkDestinations() {
    for (const [id, title] of [
      null,
      "Saved tasks",
      "Client access",
      "Project settings",
      null,
      "Capture",
      "Lessons",
    ].entries()) {
      if (!title) continue;
      for (const action of ["view", "refresh", "project"]) {
        await app.visit(action, action === "view" ? id : undefined);
        const html = app.content();
        assert.match(html, new RegExp("<h1[^>]*>" + title + "</h1>"));
        assert.match(html, /data-action="project">Choose project/);
        const active = id;
        assert.equal(app.buttons[active].classList.on, true);
        assert.equal(app.buttons[active]["aria-current"], "page");
        assert.equal(
          app.buttons.filter(
            (b: { classList: { on: boolean } }) => b.classList.on,
          ).length,
          1,
        );
        assert.doesNotMatch(html, /No events recorded|No saved tasks|Calendar/);
      }
    }
  }
  await checkDestinations();
  pick = true;
  await app.visit("project");
  assert.match(app.content(), /<h1[^>]*>Lessons<\/h1>/);
  assert.match(app.content(), /Calendar/);
  pick = false;
  await app.visit("view", 5);
  app.filter().kind = "checkpoint";
  await app.visit("project");
  assert.match(app.content(), /<h1[^>]*>Capture<\/h1>/);
  assert.equal(app.filter().kind, "checkpoint");
  assert.match(app.picker(), /<span>Calendar<\/span>/);
  assert.doesNotMatch(app.content(), /data-action="project">Choose project/);
  await app.visit("close", 6);
  assert.equal(app.filter().kind, "");
  assert.match(app.content(), /<h1[^>]*>Lessons<\/h1>/);
  assert.doesNotMatch(app.content(), /Calendar/);
  await checkDestinations();
  assert.equal(
    calls.every((action) =>
      [
        "view",
        "refresh",
        "project",
        "close",
        "projectTotals",
        "projectDirectory",
        "lessonSection",
      ].includes(action),
    ),
    true,
  );
});
