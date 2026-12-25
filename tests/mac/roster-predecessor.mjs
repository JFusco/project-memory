import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  lstatSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { readRoster } from "../../server/store/proposal-roster.ts";
import { enrollment } from "../unit/projects/proposal-fixture.ts";
import { writeFixtureRoster } from "../unit/store/roster-fixture.ts";

// Pass one predecessor .app. Only the fixture uses the current checkout.
// Run the predecessor's status operation with its own Node and engine.
assert.equal(process.argv.length, 3, "Expected one app bundle");
const contents = realpathSync(join(process.argv[2], "Contents"));
const reader = `
  import { readFileSync } from "node:fs";
  import { manageWriters } from "./server/projects/proposal-enrollment.ts";
  const {directory, request} = JSON.parse(readFileSync(0,"utf8"));
  try {
    const { state, active } = manageWriters(directory, request, () => true);
    console.log(JSON.stringify({ state, active }));
  } catch (error) {
    if (error.message !== "Invalid installation") throw error;
    console.log(JSON.stringify({ refused: error.message }));
  }
`;

// Include the checkout, store, installation and any newly created files.
// A byte-identical replacement would still invalidate a physical binding.
function snapshot(root) {
  return readdirSync(root, { recursive: true })
    .sort()
    .map((name) => {
      const path = join(root, name);
      const stat = lstatSync(path, { bigint: true });
      assert.ok(stat.isDirectory() || stat.isFile());
      const hash = stat.isFile()
        ? createHash("sha256").update(readFileSync(path)).digest("hex")
        : null;
      return [
        name,
        stat.dev,
        stat.ino,
        stat.birthtimeNs,
        stat.mtimeNs,
        stat.mode,
        hash,
      ];
    });
}

test("a predecessor refuses a versioned roster and reads the same legacy approvals without writes", (t) => {
  const home = mkdtempSync(join(tmpdir(), "pm-predecessor-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const previous = process.env.HOME;
  process.env.HOME = home;
  t.after(() => {
    if (previous === undefined) delete process.env.HOME;
    else process.env.HOME = previous;
  });
  const f = enrollment(t);
  const { directory, builds, repo } = f;
  const request = {
    home: f.home,
    checkout: repo.root,
    builds,
    action: "status",
    agents: [],
  };
  function inspect() {
    assert.deepEqual(readdirSync(f.home), [repo.project + ".sqlite"]);
    const files = readdirSync(directory);
    assert.equal(files.length, 1);
    assert.match(files[0], /^[a-f0-9]{64}\.sqlite$/);
    const before = snapshot(f.root);
    const output = execFileSync(
      join(contents, "Helpers/node"),
      [
        "--disable-warning=ExperimentalWarning",
        "--input-type=module",
        "--eval",
        reader,
      ],
      {
        cwd: join(contents, "Resources/engine"),
        input: JSON.stringify({ directory, request }),
        env: { HOME: f.root, TMPDIR: f.root, PATH: "/usr/bin:/bin" },
        encoding: "utf8",
        timeout: 60000,
      },
    );
    assert.deepEqual(snapshot(f.root), before);
    return JSON.parse(output);
  }

  const agents = ["claude"];
  assert.deepEqual(f.change("apply", agents).active, agents);
  const body = readRoster(directory, (text) => text);
  const { registrations } = JSON.parse(body);
  assert.ok(Array.isArray(registrations), "Expected a versioned roster");
  assert.ok(body === JSON.stringify({ version: 1, registrations }));
  assert.equal(registrations.length, 1);
  assert.deepEqual(registrations[0].active, agents);
  assert.equal(registrations[0].writers.length, 1);
  assert.deepEqual(inspect(), { refused: "Invalid installation" });

  const legacy = JSON.stringify(registrations);
  writeFixtureRoster(directory, legacy);
  assert.equal(
    readRoster(directory, (text) => text),
    legacy,
  );
  assert.deepEqual(inspect(), { state: "ready", active: agents });
});
