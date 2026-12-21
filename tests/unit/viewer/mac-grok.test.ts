import { test, type TestContext } from "node:test";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const check = resolve("scripts/mac/dashboard/check-grok.mjs");
const cli = resolve("server/cli.ts");

function fixture(t: TestContext, scenario = "connected") {
  const parent = fs.realpathSync(
    fs.mkdtempSync(join(tmpdir(), "grok sample ")),
  );
  t.after(() => fs.rmSync(parent, { recursive: true, force: true }));
  const fake = join(parent, "fake.cjs");
  fs.writeFileSync(
    fake,
    String.raw`
    const assert = require("node:assert/strict");
    const fs = require("node:fs"), {dirname,join} = require("node:path");
    const mode = ${JSON.stringify(scenario)};
    const root = dirname(process.cwd()), env = process.env;
    assert.equal(dirname(root),__dirname);
    assert.equal(process.cwd(),join(root,"project"));
    for (const [key,dir] of Object.entries({HOME:"home",GROK_HOME:"config",TMPDIR:"tmp",
      PROJECT_MEMORY_HOME:"memory",XDG_CONFIG_HOME:"config",XDG_CACHE_HOME:"cache"}))
      assert.equal(env[key],join(root,dir));
    for (const key of ["XAI_API_KEY","GROK_API_KEY","NODE_OPTIONS","CODEX_HOME","CLAUDE_CONFIG_DIR"])
      assert.equal(env[key],undefined);
    assert.deepEqual(fs.readdirSync(env.PROJECT_MEMORY_HOME),[]);
    assert.deepEqual(fs.readdirSync(process.cwd()),[".git"]);
    const log = step => fs.appendFileSync(join(__dirname,"runs"),JSON.stringify({step,root,pid:process.pid})+"\n");
    const args = process.argv.slice(2);
    if (args[0] === "--version") {
      assert.deepEqual(args,["--version"]);
      log("version");
      console.log("grok "+(mode==="an unsupported version"?"2.0.24":"2.0.25")+" (d45bc0d81417, public 1.0.116) [unified]");
      return;
    }
    assert.deepEqual(args.slice(0,3),["--leader-socket",join(env.TMPDIR,"g"),"mcp"]);
    const name = "project_memory_baseline", file = join(env.GROK_HOME,"config.toml");
    if (args[3] === "list") {
      assert.deepEqual(args.slice(4),["--json"]);
      assert(!fs.existsSync(file));
      log("list");
      console.log(JSON.stringify(mode === "a stale registration" ? [{name,enabled:true}] : []));
      if (mode === "a failed disconnect check") process.exitCode = 1;
      return;
    }
    assert.equal(fs.statSync(file).mode & 0o077,0);
    const settings = fs.readFileSync(file,"utf8").trim().split("\n");
    const argv = JSON.parse(settings[2].slice("args = ".length));
    assert.match(argv[3],/^[a-f0-9]{64}$/);
    assert.deepEqual(argv,["--disable-warning=ExperimentalWarning",${JSON.stringify(cli)},"baseline-mcp",argv[3]]);
    assert.deepEqual(settings,["[mcp_servers."+name+"]","command = "+JSON.stringify(process.execPath),
      "args = "+JSON.stringify(argv),"enabled = true",
      "env = { PROJECT_MEMORY_HOME = "+JSON.stringify(env.PROJECT_MEMORY_HOME)+" }"]);
    if (args[3] === "doctor") {
      assert.deepEqual(args.slice(4),["--json",name]);
      log("doctor");
      if (mode === "an interruption") {
        process.kill(process.ppid, "SIGINT");
        setTimeout(()=>process.exit(1),5000);
        return;
      }
      const checks = [{label:"command found",passed:true},{label:"server started",passed:true},
        {label:"handshake OK",passed:true,detail:"protocol 2025-11-25"},{label:"1 tools discovered",passed:true}];
      const target = [process.execPath,...argv].join(" ");
      const server = {name,transport:"stdio",source:"config",healthy:true,checks,target};
      const sources = [{path:"~/.grok/config.toml",status:{status:"found",server_count:1}},
        {path:"~/.claude.json",status:{status:"not_found"}}];
      if (mode === "a broken command") {
        server.healthy = false;
        server.checks = [{label:"command found",passed:false}];
      }
      if (mode === "a failed handshake") checks[2].passed = false;
      if (mode === "imported settings") sources[1].status = {status:"found",server_count:1};
      if (mode === "a different command") server.target = "/other";
      if (mode === "changed") fs.writeFileSync(file,"keep this");
      console.log(JSON.stringify({healthy_count:+server.healthy,failing_count:+!server.healthy,servers:[server],sources}));
      return;
    }
    assert.deepEqual(args.slice(3),["list-tools",name]);
    const input = ["initialize","tools/list"].map((method,id)=>JSON.stringify({
      jsonrpc:"2.0",id,method,params:id?{}:{protocolVersion:"2025-11-25"}
    })).join("\n")+"\n";
    const output = require("node:child_process").execFileSync(process.execPath,argv,{input,encoding:"utf8",timeout:10000});
    const [init,list] = output.trim().split("\n").map(line=>JSON.parse(line));
    assert.equal(init.result.protocolVersion,"2025-11-25");
    assert.equal(init.result.serverInfo.name,"project-memory");
    assert(!("instructions" in init.result));
    const names = list.result.tools.map(tool=>tool.name);
    assert.deepEqual(names,["baseline"]);
    log("list-tools");
    if (mode === "a missing tool") names.pop();
    if (mode === "an extra tool") names.push("autosave");
    if (mode === "a different tool") names[0] = "autosave";
    console.log("Tools for "+name+" ("+names.length+"):");
    for (const tool of names) console.log("- "+tool+" ()");
  `,
  );

  // A separate runner keeps the fake client's SIGINT inside this sample.
  const script = `import { checkGrok } from ${JSON.stringify(check)};
    import { writeFileSync } from "node:fs";
    import { join } from "node:path";
    const [fake, cli, parent, mode] = process.argv.slice(1);
    await checkGrok([process.execPath, fake], cli, parent, async root => {
      if (mode === "recreated") writeFileSync(join(root,"config/config.toml"),"keep this",{flag:"wx"});
      return mode !== "busy";
    }).catch(error => { console.error(error.message); process.exitCode = 1; });`;
  const args = ["-e", script, fake, cli, parent, scenario];
  const result = spawnSync(process.execPath, args, {
    encoding: "utf8",
    timeout: 60000,
    killSignal: "SIGKILL",
  });
  assert.equal(result.status, scenario === "connected" ? 0 : 1, result.stderr);
  const runs = fs
    .readFileSync(join(parent, "runs"), "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  const removed = () => {
    assert.match(result.stdout, /Sample removed\./);
    assert.deepEqual(fs.readdirSync(parent).sort(), ["fake.cjs", "runs"]);
  };
  return { runs, error: result.stderr.trim(), removed };
}

test("Grok CLI sees only baseline, then a fresh process checks removal", (t) => {
  const { runs, error, removed } = fixture(t);
  assert.equal(error, "");
  assert.deepEqual(
    runs.map(({ step }) => step),
    ["version", "doctor", "list-tools", "list"],
  );
  assert.equal(new Set(runs.map(({ root }) => root)).size, 1);
  assert.equal(new Set(runs.map(({ pid }) => pid)).size, 4);
  removed();
});

for (const [mode, lastStep, reason] of [
  ["an unsupported version", "version", /2\.0\.25/],
  ["a broken command", "doctor", /sample tool/],
  ["a failed handshake", "doctor", /sample tool/],
  ["a different command", "doctor", /sample tool/],
  ["imported settings", "doctor", /sample tool/],
  ["an interruption", "doctor", /Check cancelled\./],
  ["a missing tool", "list-tools", /sample tool/],
  ["an extra tool", "list-tools", /sample tool/],
  ["a different tool", "list-tools", /sample tool/],
  ["a stale registration", "list", /disconnection/],
  ["a failed disconnect check", "list", /disconnection/],
] as const) {
  test(`Grok CLI stops at ${lastStep} for ${mode} and cleans up`, (t) => {
    const { runs, error, removed } = fixture(t, mode);
    assert.match(error, reason);
    assert.equal(runs.at(-1).step, lastStep);
    removed();
  });
}

test("busy samples and edited or recreated Grok settings are kept at the reported path", (t) => {
  for (const mode of ["busy", "changed", "recreated"]) {
    const { runs, error } = fixture(t, mode);
    const { root } = runs[0];
    assert(error.endsWith("Kept " + root));
    assert.deepEqual(fs.readdirSync(join(root, "memory")), []);
    if (mode !== "busy")
      assert.equal(
        fs.readFileSync(join(root, "config/config.toml"), "utf8"),
        "keep this",
      );
  }
});
