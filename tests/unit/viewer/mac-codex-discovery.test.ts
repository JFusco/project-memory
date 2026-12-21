import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const transport = resolve("scripts/mac/dashboard/codex-discovery.mjs");
const discover: (
  command: string[],
  options: { cwd: string; env: NodeJS.ProcessEnv; signal: AbortSignal },
  present: boolean,
  timeout?: number,
) => Promise<void> = (await import(transport)).discover;

function client(t: TestContext) {
  const cwd = realpathSync(mkdtempSync(join(tmpdir(), "codex discovery ")));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const file = join(cwd, "fake.cjs");
  writeFileSync(
    file,
    `
    const mode = process.argv[2];
    const reply = (id,result) => console.log(JSON.stringify({id,result}));
    const input = require("node:readline").createInterface({input:process.stdin});
    input.on("line",line=>{
      const {method,id} = JSON.parse(line);
      if (method === "initialize") {
        if (mode === "hang") return;
        if (mode === "request") return console.log(JSON.stringify({id,method:"permission/request"}));
        if (mode === "oversize") return console.log("!".repeat(70000));
        if (mode === "early") return process.exit(0);
        if (mode === "error") return console.log(JSON.stringify({id,error:{message:"private"}}));
        return reply(id,{codexHome:mode==="home"?"/other":process.env.CODEX_HOME});
      }
      if (method !== "mcpServerStatus/list") return;
      const server = {name:"project_memory_baseline", enabled:true,resources:[],resourceTemplates:[],
        tools:{baseline:{name:"baseline"}}};
      const result = {data:[server],nextCursor:null};
      if (mode === "broken") server.tools = {};
      if (mode === "other") server.name = "other";
      if (mode === "mismatch") server.tools.baseline.name = "history";
      if (mode === "extra") server.tools.autosave = {name:"autosave"};
      if (mode === "resource") server.resources.push({name:"private"});
      if (mode === "templates") server.resourceTemplates.push({name:"private"});
      if (mode === "incomplete") delete server.resources;
      if (mode === "next") result.nextCursor = "more";
      if (mode === "duplicate") result.data.push(server);
      if (mode === "absent") result.data = [];
      reply(mode === "wrong-id"?id+1:id,result);
      if (mode === "repeated") reply(id,result);
      if (mode === "partial") process.stdout.write("{");
      if (mode === "bad-exit") process.exitCode = 1;
    });
  `,
  );
  const run = (
    scenario: string,
    signal = new AbortController().signal,
    timeout = 5000,
  ) =>
    discover(
      [process.execPath, file, scenario],
      { cwd, env: { HOME: cwd, CODEX_HOME: cwd }, signal },
      true,
      timeout,
    );
  return run;
}

test("an enabled server still needs exactly one matching tool and no other resources", async (t) => {
  const run = client(t);
  await run("complete");
  for (const mode of [
    "broken",
    "other",
    "mismatch",
    "extra",
    "resource",
    "templates",
    "duplicate",
    "absent",
  ])
    await assert.rejects(run(mode), /incomplete check/, mode);
});

test("wrong home, partial or unexpected replies and unclean exit fail the check", async (t) => {
  const run = client(t);
  for (const mode of [
    "home",
    "incomplete",
    "next",
    "wrong-id",
    "repeated",
    "partial",
    "error",
    "request",
    "oversize",
    "early",
    "bad-exit",
  ])
    await assert.rejects(run(mode), /incomplete check/, mode);
});

test("an unresponsive client stops on cancellation or timeout", async (t) => {
  const run = client(t);
  const controller = new AbortController();
  const pending = run("hang", controller.signal);
  controller.abort(Error("Cancelled"));
  await assert.rejects(pending, /Cancelled/);
  await assert.rejects(run("hang", controller.signal), /Cancelled/);
  await assert.rejects(run("hang", undefined, 100), /incomplete check/);
});
