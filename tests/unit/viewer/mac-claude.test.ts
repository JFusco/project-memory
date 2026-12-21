import { spawn } from "node:child_process";
import { once } from "node:events";
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const check = resolve("scripts/mac/dashboard/check-claude.mjs");
const sample: (
  claude: string,
  cli: string,
  parent: string,
  finished?: (root: string) => Promise<boolean>,
) => Promise<void> = (await import(check)).sample;

const supportedVersion = "2.1.353 (Claude Code)";
function fixture(t: TestContext, action = "", version = supportedVersion) {
  const parent = realpathSync(mkdtempSync(join(tmpdir(), "sample space ")));
  t.after(() => rmSync(parent, { recursive: true, force: true }));
  const claude = join(parent, "fake-client");
  const cli = resolve("server/cli.ts");
  const report = join(parent, "started");
  const fake = `#!${process.execPath}
    const fs = require("node:fs");
    const assert = require("node:assert/strict");
    const path = require("node:path");
    const cwd = process.cwd(), root = path.dirname(cwd);
    const env = process.env;
    assert.equal(path.dirname(root), __dirname);
    assert.equal(path.basename(cwd), "project");
    for (const [key, dir] of Object.entries({HOME:"home", CLAUDE_CONFIG_DIR:"config", TMPDIR:"tmp",
      PROJECT_MEMORY_HOME:"memory", XDG_CACHE_HOME:"cache"})) assert.equal(env[key], path.join(root,dir));
    assert.equal(env.ANTHROPIC_BASE_URL, "http://127.0.0.1:0");
    assert.equal(env.CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC, "1");
    assert.equal(env.DISABLE_AUTOUPDATER, "1");
    assert.equal(env.ANTHROPIC_API_KEY, undefined);
    assert.equal(env.NODE_OPTIONS, undefined);
    if (process.argv[2] === "--version") {
      console.log(${JSON.stringify(version)}); process.exit(0);
    }
    const file = path.join(root,"sample.json");
    assert.deepEqual(process.argv.slice(2), ["--bare","--setting-sources","project","--strict-mcp-config",
      "--mcp-config", file, "--tools", ""]);
    assert.equal(fs.statSync(root).mode & 0o077, 0);
    assert.equal(fs.statSync(file).mode & 0o077, 0);
    const generated = JSON.parse(fs.readFileSync(file));
    const {command,args} = generated.mcpServers.project_memory_baseline;
    assert.equal(command,process.execPath);
    assert.deepEqual(args.slice(0,3),["--disable-warning=ExperimentalWarning",${JSON.stringify(cli)},"baseline-mcp"]);
    assert.match(args[3],/^[a-f0-9]{64}$/);
    assert.equal(args.length,4);
    assert.deepEqual(generated,{mcpServers:{project_memory_baseline:{command,args,env:{PROJECT_MEMORY_HOME:env.PROJECT_MEMORY_HOME}}}});
    assert.deepEqual(fs.readdirSync(env.PROJECT_MEMORY_HOME),[]);
    assert.deepEqual(fs.readdirSync(cwd),[".git"]);
    fs.writeFileSync(path.join(env.CLAUDE_CONFIG_DIR,"temporary"),"sample");
    fs.writeFileSync(path.join(__dirname,"started"),root);
    ${action}
    `;
  writeFileSync(claude, fake, { mode: 0o700 });
  const run = (idle: boolean | "native" = true, engine = cli) => {
    const finished = idle === "native" ? undefined : async () => idle;
    return sample(claude, engine, parent, finished);
  };
  return { parent, run, started: () => readFileSync(report, "utf8") };
}

test("a temporary session uses only the restricted local server and cleans up", async (t) => {
  const { parent, run, started } = fixture(t);
  await run(process.platform === "darwin" ? "native" : true);
  assert.equal(existsSync(started()), false);
  assert.deepEqual(readdirSync(parent).sort(), ["fake-client", "started"]);
});

test("a newer client can cancel and interrupts during setup or cleanup report removal", async (t) => {
  const cancel = "process.exit(130);";
  const interrupt = `#!${process.execPath}\nprocess.kill(-process.ppid, 'SIGINT');\nsetInterval(()=>{}, 1000);`;
  const script = `import { sample } from ${JSON.stringify(check)};
    await sample(...process.argv.slice(1), async () => {
      process.kill(process.pid, "SIGINT");
      await new Promise(resolve => setTimeout(resolve, 100));
      return true;
    }).catch(error => { console.error(error.message); process.exitCode = 1; });`;
  for (const setup of [false, true]) {
    const { parent, started } = fixture(t, cancel, "2.2.0 (Claude Code)");
    const claude = join(parent, "fake-client");
    if (setup) writeFileSync(claude, interrupt);
    const args = ["-e", script, claude, resolve("server/cli.ts"), parent];
    const child = spawn(process.execPath, args, {
      detached: true,
      timeout: 60000,
    });
    const [out, err, [status]] = await Promise.all([
      child.stdout.setEncoding("utf8").toArray(),
      child.stderr.setEncoding("utf8").toArray(),
      once(child, "close"),
    ]);
    assert.equal(status, 1, err.join(""));
    assert.match(err.join(""), setup ? /2\.1\.353/ : /Claude Code stopped/);
    assert.match(out.join(""), /Sample removed\./);
    if (setup) assert.deepEqual(readdirSync(parent), ["fake-client"]);
    else assert.equal(existsSync(started()), false);
  }
});

test("older and unrecognized clients cannot start a session", async (t) => {
  for (const version of ["2.1.352 (Claude Code)", "Other 3.0.0"]) {
    const { parent, run } = fixture(t, "", version);
    await assert.rejects(run(), /2\.1\.353/);
    assert.deepEqual(readdirSync(parent), ["fake-client"]);
  }
});

test("a different generated command cannot start a client", async (t) => {
  const { parent, run } = fixture(t);
  const file = join(parent, "changed.cjs");
  writeFileSync(
    file,
    `console.log('[mcp_servers.project_memory_baseline]\\ncommand = "/bin/sh"\\nargs = []\\nenabled = true')`,
  );
  await assert.rejects(run(true, file), /local Project Memory check/);
  assert.deepEqual(readdirSync(parent).sort(), ["changed.cjs", "fake-client"]);
});

test("retain work in the project, memory, edited configuration, or a sample still in use", async (t) => {
  for (const name of [
    "project/draft",
    "memory/saved",
    "sample.json",
    "new-file",
    null,
  ]) {
    const action = name
      ? `fs.writeFileSync(path.join(root, ${JSON.stringify(name)}), "keep")`
      : "";
    const { run, started } = fixture(t, action);
    await assert.rejects(run(name !== null), /Kept/);
    assert.equal(existsSync(started()), true);
    if (name) assert.equal(readFileSync(join(started(), name), "utf8"), "keep");
  }
});

test("a wider catalog, private instructions, or a readable baseline stops before Claude", async (t) => {
  const { parent, run } = fixture(t);
  const file = join(parent, "bad.cjs");
  for (const unsafe of ["extra tool", "instructions", "contents"]) {
    writeFileSync(
      file,
      `
      if (process.argv[2] === "baseline-config") {
        console.log("[mcp_servers.project_memory_baseline]");
        console.log("command = " + JSON.stringify(process.execPath));
        console.log("args = " + JSON.stringify(["--disable-warning=ExperimentalWarning",__filename,"baseline-mcp","e".repeat(64)]));
        console.log("enabled = true");
      } else {
        const failure = ${JSON.stringify(unsafe)};
        const tools = [{name:"baseline"}];
        if (failure === "extra tool") tools.push({name:"autosave"});
        for (const response of [
          {id:0,result:failure === "instructions"?{instructions:"hidden"}:{}},
          {id:1,result:{tools}},
          failure === "contents"?{id:2,result:{content:"hidden"}}:{id:2,error:{}},
          {id:3,error:{}}
        ]) console.log(JSON.stringify(response));
      }
    `,
    );
    await assert.rejects(run(true, file), /local Project Memory check/);
    assert.deepEqual(readdirSync(parent).sort(), ["bad.cjs", "fake-client"]);
  }
});
