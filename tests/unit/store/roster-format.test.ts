import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { StatementSync } from "node:sqlite";
import test from "node:test";
import { registrations } from "../../../server/projects/proposal-registry.ts";
import {
  readRoster,
  withRoster,
} from "../../../server/store/proposal-roster.ts";
import { enrollment } from "../projects/proposal-fixture.ts";
import { writeFixtureRoster } from "./roster-fixture.ts";

const empty = '{"version":1,"registrations":[]}';

test("absent and empty legacy installations stay untouched until a writer is approved", (t) => {
  const { directory, status, change } = enrollment(t);
  status();
  assert.deepEqual(readdirSync(directory), []);
  withRoster(directory, true, ({ body }) => assert.equal(body, "[]"));
  const [name] = readdirSync(directory);
  const file = join(directory, name);
  const original = readFileSync(file);
  status();
  assert.equal(
    readRoster(directory, (body) => body),
    "[]",
  );
  assert.deepEqual(readFileSync(file), original);
  change("apply", ["claude"]);
  const body = readRoster(directory, (value) => value);
  assert.equal(
    body,
    JSON.stringify({ version: 1, registrations: registrations(body) }),
  );
  assert.deepEqual(registrations(empty), []);
});

test("an unsupported body cannot be read, repaired by enrollment or silently downgraded", (t) => {
  const { directory, change, status, stored } = enrollment(t);
  change("apply", ["claude"]);
  const [name] = readdirSync(directory);
  const file = join(directory, name);
  const before = stored();
  for (const body of [
    "broken-private-example",
    "null",
    "[null]",
    '{"version":1,"registrations":[null]}',
    '{"version":2,"registrations":[]}',
    '{"version":1,"registrations":[],"other":[]}',
    '{"version":1,"version":1,"registrations":[]}',
    '{"version":"1","registrations":[]}',
    '{"version":1,"registrations":null}',
    '{"version":1,"registrations":[{}]}',
    " [ ]",
  ]) {
    writeFixtureRoster(directory, body);
    const original = readFileSync(file);
    assert.throws(() => registrations(body), {
      message: "Invalid installation",
    });
    assert.throws(() => readRoster(directory, () => true));
    assert.throws(() => withRoster(directory, true, () => true));
    assert.throws(() => status());
    assert.throws(() => change("apply", ["grok"]));
    assert.deepEqual(readFileSync(file), original);
    assert.deepEqual(readdirSync(directory), [name]);
    assert.deepEqual(stored(), before);
  }
});

test("a failed first publication retains the exact legacy bytes and requires reconciliation", (t) => {
  const { directory, change, status, connect, raw, stored } = enrollment(t);
  change("apply", ["claude"]);
  connect()(
    raw,
    () => true,
    () => true,
  );
  const prior = stored();
  const legacy = JSON.stringify(readRoster(directory, registrations));
  writeFixtureRoster(directory, legacy);
  const [name] = readdirSync(directory);
  const file = join(directory, name);
  const original = readFileSync(file);
  const run = StatementSync.prototype.run;
  let proposed: unknown;
  const hook = t.mock.method(
    StatementSync.prototype,
    "run",
    function (this: StatementSync, ...args: unknown[]) {
      const result = Reflect.apply(run, this, args);
      if (this.sourceSQL.startsWith("UPDATE roster")) {
        proposed = args[0];
        throw Error("Interrupted");
      }
      return result;
    },
  );
  try {
    assert.throws(() => change("apply", ["grok"]), /Interrupted/);
  } finally {
    hook.mock.restore();
  }
  assert.equal(JSON.parse(String(proposed)).version, 1);
  assert.deepEqual(readFileSync(file), original);
  assert.equal(status().state, "enrollment-incomplete");
  assert.throws(() => connect("grok"));
  change("reconcile", ["grok"]);
  assert.deepEqual(stored(), prior);
  assert.equal(status().state, "ready");
  assert.throws(() => connect("grok"));
  connect("claude");
  change("apply", ["grok"]);
  connect("grok");
  const body = readRoster(directory, (value) => value);
  assert.equal(JSON.parse(body).version, 1);
  assert.throws(() =>
    withRoster(directory, true, (lock) => lock.publish("[]")),
  );
  assert.equal(
    readRoster(directory, (value) => value),
    body,
  );
});
