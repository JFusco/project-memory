import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { registrations } from "../../../server/projects/proposal-registry.ts";
import { readRoster } from "../../../server/store/proposal-roster.ts";
import { enrollment } from "./proposal-fixture.ts";

test("versioned groups reject ambiguous selections and unpublished or mismatched grants", (t) => {
  const { directory, change } = enrollment(t);
  change("apply", ["claude"]);
  const list = readRoster(directory, registrations);
  const writer = list[0].writers[0];
  const { stamp, build } = writer;
  const selection = { stamp, build, audience: "terminal" };
  const retention = {
    version: 1,
    confirmation: randomUUID(),
    selected: [selection],
    pending: [stamp],
    active: [],
  };
  const parse = (value: unknown) =>
    registrations(
      JSON.stringify({ version: 1, registrations: list, retention: value }),
    );
  assert.deepEqual(parse(retention), list);
  const member = { stamp, generation: randomUUID(), group: randomUUID() };
  for (const bad of [
    null,
    {},
    { ...retention, other: true },
    { ...retention, version: 2 },
    { ...retention, selected: [selection, selection] },
    { ...retention, selected: [{ ...selection, audience: "all" }] },
    { ...retention, pending: [stamp, stamp] },
    { ...retention, pending: [randomUUID()] },
    { ...retention, pending: [], active: [member] },
  ]) {
    assert.throws(() => parse(bad), { message: "Invalid installation" });
  }
  writer.intake = {
    generation: member.generation,
    paused: false,
    retention: { group: member.group, audience: "terminal" },
  };
  const active = { ...retention, pending: [], active: [member] };
  assert.deepEqual(parse(active), list);
  for (const bad of [
    { ...active, active: [member, member] },
    { ...active, active: [{ ...member, generation: randomUUID() }] },
    { ...active, active: [{ ...member, group: randomUUID() }] },
    { ...active, selected: [{ ...selection, audience: "primary" }] },
  ])
    assert.throws(() => parse(bad), { message: "Invalid installation" });
});
