import assert from "node:assert/strict";
import {
  copyFileSync,
  existsSync,
  readFileSync,
  readdirSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { localReview } from "../../../../server/sessions/local-review.ts";
import { proposal } from "../../../../server/sessions/proposal.ts";
import { seed } from "./fixture.ts";
import { capture, restore, type Source } from "./generation.ts";

const bytes = (files: readonly Source[]) =>
  files.map(({ file }) => readFileSync(file));

test("restoring a full generation never overwrites a destination or changes its sources", async (t) => {
  const { root, sources } = await seed(t);
  const originals = bytes(sources);
  const output = join(root, "bundle");
  const generation = await capture(sources, output);
  const pristine = bytes(generation.files);
  assert.equal(generation.files.length, sources.length);
  const manifest = readFileSync(join(output, "manifest.json"));
  assert.equal(readdirSync(output).includes("manifest.json"), true);
  await assert.rejects(capture(sources, output));
  const nested = join(dirname(sources[0].file), "nested");
  await assert.rejects(restore(generation, nested));
  assert.equal(existsSync(nested), false);
  const destination = join(root, "restored");
  const copy = await restore(generation, destination);
  assert.deepEqual(
    copy.map(({ role, project }) => ({ role, project })),
    sources.map(({ role, project }) => ({ role, project })),
  );
  const restored = bytes(copy);
  await assert.rejects(restore(generation, destination));
  assert.deepEqual(bytes(copy), restored);
  assert.deepEqual(bytes(generation.files), pristine);
  assert.deepEqual(readFileSync(join(output, "manifest.json")), manifest);
  assert.deepEqual(bytes(sources), originals);
});

test("a manifest and all its physical files must come from the same complete generation", async (t) => {
  const { root, sources } = await seed(t);
  const originals = bytes(sources);
  const first = await capture(sources, join(root, "first"));
  const second = await capture(sources, join(root, "second"));
  assert.notEqual(first.id, second.id);
  const manifest = join(first.root, "manifest.json");
  const data = readFileSync(manifest);
  const refused = async (name: string, expected?: RegExp) => {
    const destination = join(root, name);
    const attempt = restore(first, destination);
    if (expected) await assert.rejects(attempt, expected);
    else await assert.rejects(attempt);
    assert.equal(existsSync(destination), false);
    assert.deepEqual(bytes(sources), originals);
  };
  const saved = manifest + ".held";
  renameSync(manifest, saved);
  await refused("missing");
  renameSync(saved, manifest);
  writeFileSync(
    manifest,
    JSON.stringify({ ...JSON.parse(data.toString()), version: 99 }),
  );
  await refused("unknown-reader");
  writeFileSync(manifest, readFileSync(join(second.root, "manifest.json")));
  await refused("mixed-manifest");
  writeFileSync(manifest, data);
  await restore(first, join(root, "valid"));
  const selected = first.files[0].file;
  const peer = second.files[0].file;
  const held = join(root, "held-original");
  assert.ok(readFileSync(selected).equals(readFileSync(peer)));
  renameSync(selected, held);
  renameSync(peer, selected);
  await refused("mixed-files", /Mixed generation/);
  renameSync(selected, peer);
  renameSync(held, selected);
  await restore(first, join(root, "intact"));
  writeFileSync(selected, "truncated");
  await refused("damage");
});

test("the generation needs distinct project identities, the queue and the roster", async (t) => {
  const { root, sources } = await seed(t);
  const originals = bytes(sources);
  for (const [i, invalid] of [
    sources.filter((s) => s.role !== "queue"),
    sources.filter((s) => s.role !== "roster"),
    sources.filter((s) => s.role !== "project"),
    [...sources, sources[0]],
    [{ ...sources[0], project: sources[1].project }, ...sources.slice(1)],
  ].entries()) {
    await assert.rejects(capture(invalid, join(root, "bad-" + i)));
    assert.deepEqual(bytes(sources), originals);
  }

  const { file } = sources[0];
  const held = join(root, "held-inbox");
  const destination = join(root, "replacement-check");
  renameSync(file, held);
  try {
    copyFileSync(held, file);
    await assert.rejects(capture(sources, destination), /Replaced project/);
    assert.equal(existsSync(destination), false);
    assert.deepEqual(readFileSync(held), originals[0]);
    assert.deepEqual(bytes(sources), originals);
  } finally {
    renameSync(held, file);
  }
  await capture(sources, destination);
  assert.deepEqual(bytes(sources), originals);
});

test("later saves and revocations each block replay of an older snapshot", async (t) => {
  const { root, sources, drafts, inbox } = await seed(t);
  const save = await capture(sources, join(root, "before-save"));
  const pristine = bytes(save.files);
  const review = localReview(drafts.home, drafts.repo, Date.now);
  try {
    const next = review.select("new");
    const title = "Late delivery";
    assert.ok(
      next.save(
        proposal(null, { title, next: "Review the arrivals" }),
        () => true,
      ).task,
    );
  } finally {
    review.close();
  }
  const newer = bytes(sources);
  const stale = join(root, "obsolete");
  await assert.rejects(restore(save, stale), /Stale originals/);
  assert.equal(existsSync(stale), false);
  assert.deepEqual(bytes(sources), newer);
  assert.deepEqual(bytes(save.files), pristine);

  const approval = await capture(sources, join(root, "before-revocation"));
  const approved = bytes(approval.files);
  assert.deepEqual(inbox.change("revoke", ["claude"]).active, []);
  const revoked = bytes(sources);
  await assert.rejects(restore(approval, stale), /Stale originals/);
  assert.equal(existsSync(stale), false);
  assert.deepEqual(bytes(sources), revoked);
  assert.deepEqual(bytes(approval.files), approved);
  assert.throws(() => inbox.connect(), /Writer unavailable/);
});
