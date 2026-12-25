import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs, {
  linkSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test, type TestContext } from "node:test";

const script = resolve("scripts/client-setup.mjs");
const start = "<!-- client-setup:start -->";
const end = "<!-- client-setup:end -->";
const readme = "README.md";
const guide = "wiki/topics/client-setup.md";

test("the committed setup sections match the supported clients", () => {
  const run = spawnSync(process.execPath, [script], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  const summary = readFileSync(readme, "utf8");
  const details = readFileSync(guide, "utf8");
  assert.ok(summary.indexOf(end) > summary.indexOf(start));
  assert.ok(
    summary.indexOf(end) < summary.indexOf("## Start automatic capture"),
  );
  const clients = summary.split(start)[1].split(end)[0];
  assert.match(
    clients,
    /^\| Codex CLI \| Terminal session \| Yes \| `suggest_lesson` \|$/m,
  );
  assert.match(
    clients,
    /^\| Codex Desktop \| Reviewed on Mac \| Shared with Codex CLI \| `prepare_lesson` \|$/m,
  );
  assert.match(
    clients,
    /^\| Claude Desktop \| Not qualified \| None \| None \|$/m,
  );
  const setup = details.split(start)[1].split(end)[0];
  assert.match(
    setup,
    /Codex hooks registered for an approved checkout also record eligible Codex Desktop activity there under the shared Codex entry\./,
  );
  assert.match(setup, /^\| Codex CLI \| .*mcp_servers.project_memory/m);
  assert.match(setup, /^\| Codex Desktop \| .*`bind`/m);
  assert.match(setup, /^\| Codex Desktop \| `prepare_resume`.*`propose_save`/m);
  assert.match(
    setup,
    /^\| Codex Desktop \| `prepare_progress`.*`stop_progress`/m,
  );
  assert.match(
    setup,
    /^For Codex Desktop progress drafts,.*\*\*Send and allow drafts\*\* sends the selected handoff once to the requesting chat and its model\. The approval permits subsequent private progress drafts on that connection without granting further access to saved text\./m,
  );
  assert.match(
    setup,
    /A lesson draft tool can propose a repair for review\. It cannot read saved text or retain a lesson\./,
  );
  assert.match(details, /^## Manual transfer$/m);
});

function documents(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), "client-setup-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "wiki/topics"), { recursive: true });
  const stale = start + "\nold\n" + end;
  const put = (file: string, text: string) =>
    writeFileSync(join(root, file), text);
  const read = () =>
    [readme, guide].map((file) => readFileSync(join(root, file)));
  put(readme, "Before\r\n" + stale.replaceAll("\n", "\r\n") + "\r\nAfter");
  put(
    guide,
    "[Keep this](manual-handoffs.md)\n" + stale + "\n\n## Manual transfer\n",
  );
  return { root, read, put, stale };
}

test("checking drift is read-only and regeneration is repeatable and scoped", async (t) => {
  const { updateDocs } = await import(script);
  const { root, read } = documents(t);
  const before = read();
  assert.throws(() => updateDocs(root), /--write/);
  assert.throws(() => updateDocs(root, ["--write", "other"]), /Usage/);
  assert.deepEqual(read(), before);
  updateDocs(root, ["--write"]);
  const once = read();
  const [summary, details] = once.map((bytes) => bytes.toString());
  assert.ok(summary.startsWith("Before\r\n" + start + "\r\n"));
  assert.ok(summary.endsWith(end + "\r\nAfter"));
  assert.doesNotMatch(summary, /(?<!\r)\n/);
  assert.ok(
    details.startsWith("[Keep this](manual-handoffs.md)\n" + start + "\n"),
  );
  assert.ok(details.endsWith(end + "\n\n## Manual transfer\n"));
  assert.match(details, /https:\/\/code\.claude\.com\/docs\/en\/hooks/);
  assert.match(details, /https:\/\/developers\.openai\.com\/codex\/hooks\//);
  assert.match(
    details,
    /https:\/\/docs\.grok\.com\/build\/agents-window\/hooks/,
  );
  updateDocs(root, ["--write"]);
  updateDocs(root);
  assert.deepEqual(read(), once);
});

test("bad guide markers prevent writes to either file", async (t) => {
  const { updateDocs } = await import(script);
  const { root, read, put, stale } = documents(t);
  for (const invalid of [
    start,
    end,
    end + "\n" + start,
    stale + "\n" + stale,
    stale + "\n" + end,
    " " + stale,
    stale + " trailing",
    stale + "\n<!-- client-setup:bad -->",
  ]) {
    put(guide, invalid);
    const before = read();
    assert.throws(() => updateDocs(root, ["--write"]), /markers/, invalid);
    assert.deepEqual(read(), before);
  }
});

test("a linked guide cannot redirect regeneration to another file", async (t) => {
  const { updateDocs } = await import(script);
  for (const link of [symlinkSync, linkSync]) {
    const { root, read } = documents(t);
    const other = join(root, "outside.md");
    const path = join(root, guide);
    writeFileSync(other, readFileSync(path));
    rmSync(path);
    link(other, path);
    const before = read();
    assert.throws(() => updateDocs(root, ["--write"]), /regular file/);
    assert.deepEqual(read(), before);
    assert.deepEqual(readFileSync(other), before[1]);
  }
});

for (const operation of ["writeFileSync", "renameSync"] as const) {
  test(
    "a second document " + operation + " failure preserves both originals",
    async (t) => {
      const { updateDocs } = await import(script);
      const { root, read } = documents(t);
      const before = read();
      const entries = () => fs.readdirSync(root, { recursive: true }).sort();
      const initial = entries();
      let calls = 0;
      const perform = fs[operation];
      t.mock.method(fs, operation, (...args: unknown[]) => {
        if (++calls === 2) throw Error("synthetic interruption");
        return Reflect.apply(perform, fs, args);
      });
      syncBuiltinESMExports();
      try {
        assert.throws(
          () => updateDocs(root, ["--write"]),
          /synthetic interruption/,
        );
      } finally {
        t.mock.restoreAll();
        syncBuiltinESMExports();
      }
      assert.deepEqual(read(), before);
      assert.deepEqual(entries(), initial);
    },
  );
}
