import assert from "node:assert/strict";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { setupPreview } from "../../../server/agents/setup-preview.ts";
import { fixture } from "../../fixture.ts";

test("setup previews only the ten selected checkouts without writes or enrollment", (t) => {
  const { root, home, repo, git } = fixture(t, false);
  const targets = [{ checkout: repo.root, home }];
  for (let i = 1; i <= 10; ++i) {
    const checkout = join(root, "worktree-" + i);
    git("-C", repo.root, "worktree", "add", "--detach", checkout);
    if (i !== 10) targets.push({ checkout, home });
  }
  const file = join(root, "work.config.toml");
  writeFileSync(file, 'model = "private fixture"\n', { mode: 0o600 });
  const input = { client: "codex", profile: "work", file, targets };
  const files = () => readdirSync(root, { recursive: true }).sort();
  const before = files();
  const database = join(home, repo.project + ".sqlite");
  const store = readFileSync(database);
  const preview = setupPreview(input);
  assert.deepEqual(
    preview.targets.map((t) => t.checkout),
    targets.map((t) => t.checkout),
  );
  assert.equal(new Set(preview.targets.map((t) => t.checkoutId)).size, 10);
  assert.doesNotMatch(JSON.stringify(preview), /private fixture|worktree-10/);
  preview.verify(input);
  assert.deepEqual(files(), before);
  assert.deepEqual(readFileSync(database), store);
  assert.equal(readFileSync(file, "utf8"), 'model = "private fixture"\n');
});

test("the selected client and named CLI profile must match their exact configuration candidate", (t) => {
  const { root, repo, home } = fixture(t);
  const targets = [{ checkout: repo.root, home }];
  const cli = {
    client: "codex",
    profile: "work",
    file: join(root, "work.config.toml"),
    targets,
  };
  const desktop = {
    client: "codex-desktop",
    file: join(root, "config.toml"),
    targets,
  };
  const claude = {
    client: "claude",
    file: join(root, ".claude.json"),
    targets,
  };
  for (const input of [cli, desktop, claude]) {
    const preview = setupPreview(input);
    assert.equal(preview.client, input.client);
    assert.equal(preview.configuration.present, false);
    assert.equal(preview.configuration.path, input.file);
    preview.verify(structuredClone(input));
  }
  for (const input of [
    { ...cli, profile: "../outside" },
    { ...cli, profile: "other" },
    { ...cli, profile: undefined },
    { ...cli, file: desktop.file },
    { ...desktop, profile: "work" },
    { ...desktop, file: claude.file },
    { ...claude, client: "claude-desktop" },
    { ...cli, client: "grok" },
    { ...cli, targets: [] },
    { ...cli, targets: [...targets, ...targets] },
    { ...desktop, action: "install" },
  ])
    assert.throws(() => setupPreview(input));
});

test("mutating any part of a selection retires the entire preview, even if restored", (t) => {
  const { root, repo, home, init } = fixture(t);
  const other = init("other");
  const targets = [
    { checkout: repo.root, home },
    { checkout: other.root, home },
  ];
  const request = {
    client: "codex",
    profile: "work",
    file: join(root, "work.config.toml"),
    targets,
  };
  const preview = setupPreview(request);
  assert.throws(() => Object.assign(preview.targets[1], { home: root }));
  assert.throws(() => Object.assign(preview.configuration, { present: true }));
  const copy = structuredClone(request);
  request.targets.pop();
  assert.throws(() => preview.verify(request), /Preview again/);
  assert.throws(() => preview.verify(copy), /Preview again/);
  const profile = setupPreview(copy);
  copy.profile = "other";
  copy.file = join(root, "other.config.toml");
  assert.throws(() => profile.verify(copy), /Preview again/);
  const cli = setupPreview(copy);
  assert.throws(
    () =>
      cli.verify({
        client: "codex-desktop",
        file: join(root, "config.toml"),
        targets: copy.targets,
      }),
    /Preview again/,
  );
  const batch = setupPreview(copy);
  const alias = join(root, "alias");
  symlinkSync(other.root, alias);
  copy.targets[1].checkout = alias;
  assert.throws(() => batch.verify(copy), /Preview again/);
});

test("a new checkout, revision or saved folder cannot inherit a prior preview", (t) => {
  const { root, repo, home, init, git } = fixture(t);
  const second = init("second");
  const targets = [
    { checkout: repo.root, home },
    { checkout: second.root, home },
  ];
  const input = { client: "claude", file: join(root, ".claude.json"), targets };
  const preview = setupPreview(input);
  git("-C", second.root, "commit", "--allow-empty", "-qm", "Next");
  assert.throws(() => preview.verify(input), /Preview again/);
  const updated = setupPreview(input);
  renameSync(second.root, join(root, "previous"));
  init("second");
  assert.throws(() => updated.verify(input), /Preview again/);
  const replaced = setupPreview(input);
  renameSync(home, join(root, "old"));
  mkdirSync(home, { mode: 0o700 });
  assert.throws(() => replaced.verify(input), /Preview again/);
});

test("creating, editing or replacing the configuration needs another preview", (t) => {
  const { root, repo, home } = fixture(t);
  const file = join(root, "config.toml");
  const input = {
    client: "codex-desktop",
    file,
    targets: [{ checkout: repo.root, home }],
  };
  const absent = setupPreview(input);
  writeFileSync(file, "answer=41", { mode: 0o600 });
  assert.throws(() => absent.verify(input), /Preview again/);
  const original = setupPreview(input);
  writeFileSync(file, "answer=42");
  assert.throws(() => original.verify(input), /Preview again/);
  const edited = setupPreview(input);
  copyFileSync(file, file + ".copy");
  renameSync(file + ".copy", file);
  assert.throws(() => edited.verify(input), /Preview again/);
  assert.equal(readFileSync(file, "utf8"), "answer=42");
});
