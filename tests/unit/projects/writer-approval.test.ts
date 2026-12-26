import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  encodeRoster,
  registrations,
} from "../../../server/projects/proposal-registry.ts";
import {
  readRoster,
  withRoster,
} from "../../../server/store/proposal-roster.ts";
import { enrollment } from "./proposal-fixture.ts";

const intake = () => ({
  generation: randomUUID(),
  paused: true,
  retention: { group: randomUUID(), audience: "primary" as const },
});

test("only a versioned terminal approval may carry complete intake decisions", (t) => {
  const { change, directory } = enrollment(t);
  change("apply", ["claude"]);
  const [entry] = readRoster(directory, registrations);
  const valid = intake();
  const writer = { ...entry.writers[0], intake: valid };
  const list = [{ ...entry, writers: [writer] }];
  assert.deepEqual(registrations(encodeRoster(list)), list);
  assert.throws(() => registrations(JSON.stringify(list)));
  for (const invalid of [
    null,
    {},
    { ...valid, generation: 0 },
    { ...valid, paused: 0 },
    { ...valid, unknown: true },
    { ...valid, retention: null },
    { ...valid, retention: { ...valid.retention, audience: "all" } },
    { ...valid, retention: { ...valid.retention, group: "stale" } },
    { ...valid, retention: { ...valid.retention, extra: true } },
  ]) {
    const body = JSON.stringify({
      version: 1,
      registrations: [{ ...entry, writers: [{ ...writer, intake: invalid }] }],
    });
    assert.throws(() => registrations(body), {
      message: "Invalid installation",
    });
  }
  assert.throws(() =>
    registrations(
      encodeRoster([
        {
          ...entry,
          active: ["codex-desktop"],
          writers: [{ ...writer, route: "codex-desktop" }],
        },
      ]),
    ),
  );
});

test("a changed build preserves Pause and discards its predecessor's retention permission", (t) => {
  const { directory, change, builds, connect } = enrollment(t);
  change("apply", ["claude"]);
  const old = intake();
  const before = readRoster(directory, registrations)[0].writers[0].stamp;
  withRoster(directory, true, (lock) => {
    const entries = registrations(lock.body);
    entries[0].writers[0].intake = old;
    lock.publish(encodeRoster(entries));
  });
  builds.claude = "e".repeat(64);
  change("requalify", ["claude"]);
  const next = readRoster(directory, registrations)[0].writers[0];
  assert.equal(next.intake?.paused, true);
  assert.equal(next.stamp, before);
  assert.equal(next.intake.retention, undefined);
  assert.notEqual(next.intake.generation, old.generation);
  assert.throws(() => connect());
});
