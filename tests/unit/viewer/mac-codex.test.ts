import { test, type TestContext } from "node:test";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const check = resolve("scripts/mac/dashboard/check-codex.mjs");
const checkCodex: (
  command: string[],
  cli: string,
  parent: string,
  finished: (root: string) => Promise<boolean>,
) => Promise<void> = (await import(check)).checkCodex;

function fixture(t: TestContext, scenario = "normal", release = "0.177.3") {
  const parent = realpathSync(mkdtempSync(join(tmpdir(), "codex sample ")));
  t.after(() => rmSync(parent, { recursive: true, force: true }));
  const fake = join(parent, "fake.cjs");
  const report = join(parent, "runs");
  const cli = resolve("server/cli.ts");
  writeFileSync(
    fake,
    `
    const assert = require("node:assert/strict");
    const fs = require("node:fs"), path = require("node:path");
    const test = ${JSON.stringify(scenario)};
    const report = path.join(__dirname,"runs");
    const root = path.dirname(process.cwd());
    const env = process.env;
    assert.equal(path.dirname(root), __dirname);
    assert.equal(process.cwd(), path.join(root,"project"));
    for (const [key,dir] of Object.entries({HOME:"home",CODEX_HOME:"config",PROJECT_MEMORY_HOME:"memory",
      TMPDIR:"tmp",XDG_CACHE_HOME:"cache"})) assert.equal(env[key], path.join(root,dir));
    for (const key of ["OPENAI_API_KEY","CODEX_API_KEY","NODE_OPTIONS","CLAUDE_CONFIG_DIR"])
      assert.equal(env[key],undefined);
    const config = path.join(env.CODEX_HOME,"config.toml");
    assert.equal(fs.statSync(config).mode & 0o077,0);
    const settings = fs.readFileSync(config,"utf8");
    assert(settings.includes('cli_auth_credentials_store = "file"'));
    assert(settings.includes('mcp_oauth_credentials_store = "file"'));
    assert(!/trust_level|hooks|api_key|model_provider/.test(settings));
    assert.deepEqual(fs.readdirSync(env.PROJECT_MEMORY_HOME), []);
    if (process.argv[2] === "--version") {
      if (test === "interrupt") {
        process.kill(-process.ppid, "SIGINT");
        setInterval(() => {}, 1000);
        return;
      }
      console.log("codex-cli " + ${JSON.stringify(release)});
      process.exit(0);
    }
    assert.deepEqual(process.argv.slice(2),["app-server","--stdio"]);
    const first = !fs.existsSync(report);
    if (first) {
      assert(settings.includes("[mcp_servers.project_memory_baseline]"));
      assert(settings.includes("command = " + JSON.stringify(process.execPath)));
      const args = JSON.parse(settings.split("args = ")[1].split("\\n")[0]);
      assert.deepEqual(args.slice(0,3),["--disable-warning=ExperimentalWarning",${JSON.stringify(cli)},"baseline-mcp"]);
      assert.match(args[3],/^[a-f0-9]{64}$/);
      assert(settings.includes("env = { PROJECT_MEMORY_HOME = "+JSON.stringify(env.PROJECT_MEMORY_HOME)+" }"));
    } else {
      assert(!/mcp_servers|project_memory_baseline|baseline-mcp/.test(settings));
    }
    const methods = [];
    const reply = (id,result) => console.log(JSON.stringify({id,result}));
    const reader = require("node:readline").createInterface({input:process.stdin});
    reader.on("line", line => {
      const {method,params,id} = JSON.parse(line);
      methods.push(method);
      if (method === "initialize") return reply(id,{codexHome:env.CODEX_HOME});
      if (method === "initialized") return;
      assert.deepEqual(methods,["initialize","initialized","mcpServerStatus/list"]);
      assert.deepEqual(params,{serverName:"project_memory_baseline",detail:"full"});
      if (test === "changed") fs.writeFileSync(config, "keep this");
      const server = {name: params.serverName, resources:[],resourceTemplates:[], tools:{baseline:{name:"baseline"}}};
      reply(id,{nextCursor:null,data:first || test==="stale"?[server]:[]});
    });
    reader.on("close",() => fs.appendFileSync(report, JSON.stringify({pid:process.pid,root,first})+"\\n"));
  `,
  );
  const run = (
    finished: (root: string) => Promise<boolean> = async () => true,
  ) => checkCodex([process.execPath, fake], cli, parent, finished);
  const runs = () =>
    readFileSync(report, "utf8")
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));
  return { parent, run, runs };
}

test("discovery closes the first process and checks removal with a fresh one", async (t) => {
  const { parent, run, runs } = fixture(t);
  await run();
  const entries = runs();
  assert.deepEqual(
    entries.map((entry) => entry.first),
    [true, false],
  );
  assert.notEqual(entries[0].pid, entries[1].pid);
  assert.equal(entries[0].root, entries[1].root);
  assert.deepEqual(readdirSync(parent).sort(), ["fake.cjs", "runs"]);
});

test("npm 0.180.0 completes both checks and matches the two Mac instructions", async (t) => {
  const { run, runs } = fixture(t, "normal", "0.180.0");
  await run();
  assert.deepEqual(
    runs().map((entry) => entry.first),
    [true, false],
  );
  for (const file of ["check-codex.command", "Web/client-details.js"]) {
    assert.match(
      readFileSync(resolve("scripts/mac/dashboard", file), "utf8"),
      /Codex CLI 0\.177\.3 or 0\.180\.0 installed with npm/,
    );
  }
});

for (const version of [
  "0.177.4",
  "0.180.0-alpha.5.1",
  "0.180.0 extra",
  "0.180.1",
]) {
  test("no discovery for an unsupported CLI " + version, async (t) => {
    const { parent, run } = fixture(t, "normal", version);
    await assert.rejects(run(), /0\.177\.3 or 0\.180\.0/);
    assert.deepEqual(readdirSync(parent), ["fake.cjs"]);
  });
}

test("interrupting the version probe reports cancellation and removal", async (t) => {
  const { parent } = fixture(t, "interrupt");
  const script = `import { checkCodex } from ${JSON.stringify(check)};
    const [fake, cli, parent] = process.argv.slice(1);
    await checkCodex([process.execPath, fake], cli, parent, async () => true)
      .catch(error => { console.error(error.message); process.exitCode = 1; });`;
  const args = [
    "-e",
    script,
    join(parent, "fake.cjs"),
    resolve("server/cli.ts"),
    parent,
  ];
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
  assert.match(err.join(""), /Check cancelled\./);
  assert.doesNotMatch(err.join(""), /0\.177\.3/);
  assert.match(out.join(""), /Sample removed\./);
  assert.deepEqual(readdirSync(parent), ["fake.cjs"]);
});

test("a fresh process still seeing the tool cannot confirm disconnection", async (t) => {
  const { parent, run } = fixture(t, "stale");
  await assert.rejects(run(), /could not verify disconnection/);
  assert.deepEqual(
    readdirSync(parent).filter((name) =>
      name.startsWith("project-memory-check-"),
    ),
    [],
  );
});

test("busy samples and changed config files are preserved and identified", async (t) => {
  for (const scenario of ["busy", "changed"]) {
    const { parent, run } = fixture(t, scenario);
    const error = await run(async () => scenario !== "busy").catch(
      (error: Error) => error,
    );
    const kept = readdirSync(parent).find((name) =>
      name.startsWith("project-memory-check-"),
    );
    assert(kept);
    const root = join(parent, kept);
    assert(error instanceof Error && error.message.endsWith(root));
    if (scenario === "changed")
      assert.equal(
        readFileSync(join(root, "config/config.toml"), "utf8"),
        "keep this",
      );
  }
});

test("configuration recreated during cleanup is preserved and identified", async (t) => {
  const { run, runs } = fixture(t);
  await assert.rejects(
    run(async (root) => {
      writeFileSync(join(root, "config/config.toml"), "recreated config", {
        flag: "wx",
      });
      return true;
    }),
    (error: Error) =>
      error.message ===
      "Check stopped. Sample changed or still in use. Kept " + runs()[0].root,
  );
  assert.equal(
    readFileSync(join(runs()[0].root, "config/config.toml"), "utf8"),
    "recreated config",
  );
});
