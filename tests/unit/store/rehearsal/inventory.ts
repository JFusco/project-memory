import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  closeSync,
  constants,
  openSync,
  readFileSync,
  readdirSync,
  realpathSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve, sep } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { owned, storage } from "../../../../server/privacy/storage.ts";
import { digest } from "../../../../server/projects/identity.ts";
import { registrations } from "../../../../server/projects/proposal-registry.ts";
import { sources } from "../../../../server/projects/desktop-sources.ts";
import { checkCompatibility } from "../../../../server/store/compatibility.ts";
import {
  queueName,
  withQueue,
} from "../../../../server/store/desktop-queue.ts";
import { existingFile } from "../../../../server/store/file.ts";
import {
  physicalFiles,
  readRoster,
} from "../../../../server/store/proposal-roster.ts";

export type Source = {
  role: "project" | "queue" | "roster";
  file: string;
  project?: string;
};

export function temporary(path: string) {
  assert.equal(resolve(path), path);
  assert.ok(path.startsWith(realpathSync(tmpdir()) + sep));
  assert.equal(realpathSync(dirname(path)), dirname(path));
}

export function identity(file: string) {
  temporary(file);
  owned(file, "file");
  const home = dirname(file);
  assert.equal(storage(home), home);
  assert.ok(
    !readdirSync(home).some((name) => name.startsWith(basename(file) + "-")),
    "Unexpected sidecar",
  );
  return physicalFiles(home, file);
}

function inspect(entries: Source[]) {
  const projects = entries.filter((s) => s.role === "project");
  assert.ok(projects.length >= 2);
  assert.equal(new Set(projects.map((p) => p.project)).size, projects.length);
  assert.equal(entries.length, projects.length + 2);
  const roster = entries.find((s) => s.role === "roster");
  const queue = entries.find((s) => s.role === "queue");
  assert.ok(roster && queue);
  assert.equal(roster.project, undefined);
  assert.equal(queue.project, undefined);
  const directory = dirname(roster.file);
  assert.equal(
    basename(roster.file),
    digest("private-proposal-roster-v1") + ".sqlite",
  );
  assert.equal(
    queue.file,
    join(directory, "Unassigned", queueName + ".sqlite"),
  );
  for (const { file, project } of projects) {
    assert.ok(project && /^[a-f0-9]{64}$/.test(project));
    assert.equal(basename(file), project + ".sqlite");
  }
  assert.equal(new Set(entries.map((row) => row.file)).size, entries.length);
  return [
    roster,
    ...projects.sort((a, b) => a.file.localeCompare(b.file)),
    queue,
  ];
}

function approvals(directory: string, entries: Source[]) {
  const roster = readRoster(directory, registrations);
  const desktop = withQueue(
    directory,
    { readOnly: true, create: false },
    (q) => sources(q).grants,
  );
  for (const grant of [...desktop, ...roster.filter((e) => e.active.length)]) {
    const db = entries.find((s) => s.project === grant.project);
    assert.ok(db && dirname(db.file) === grant.home, "Missing project");
    assert.equal(
      physicalFiles(grant.home, db.file),
      grant.physical,
      "Replaced project",
    );
  }
}

export function compatible(db: DatabaseSync, source: Source) {
  assert.equal(db.prepare("PRAGMA journal_mode").get()?.journal_mode, "delete");
  assert.equal(db.prepare("PRAGMA application_id").get()?.application_id, 0);
  assert.equal(
    db.prepare("PRAGMA integrity_check").get()?.integrity_check,
    "ok",
  );
  assert.equal(db.prepare("PRAGMA foreign_key_check").get(), undefined);
  if (source.role === "project") checkCompatibility(db, source.project!, false);
  else
    assert.equal(
      db.prepare("PRAGMA user_version").get()?.user_version,
      source.role === "queue" ? 1 : 0,
    );
}

export function hash(bytes: Buffer) {
  return createHash("sha256").update(bytes).digest("hex");
}

// The synchronous store callbacks close on return. Hold separate reservations
// for the entire asynchronous backup, with no schema or expiry maintenance.
export async function reserved<T>(
  entries: Source[],
  action: (pins: string[]) => Promise<() => T>,
) {
  const locked: DatabaseSync[] = [];
  const descriptors: number[] = [];
  function pin({ file }: Source) {
    const physical = identity(file);
    // Closing a raw descriptor during a SQLite transaction can drop POSIX
    // locks on the same inode. Defer every close until after rollback.
    const fd = openSync(file, constants.O_RDONLY | constants.O_NOFOLLOW);
    descriptors.push(fd);
    const bytes = readFileSync(fd);
    assert.ok(
      bytes[18] === 1 && bytes[19] === 1,
      "Expected a rollback journal database",
    );
    return digest(physical + hash(bytes));
  }
  try {
    const ordered = inspect(entries);
    const pins = entries.map(pin);
    for (const source of ordered) {
      const db = new DatabaseSync(existingFile(source.file), { timeout: 0 });
      locked.push(db);
      db.exec(
        "PRAGMA trusted_schema=OFF; PRAGMA temp_store=MEMORY; BEGIN IMMEDIATE",
      );
      compatible(db, source);
    }
    const verify = () => {
      assert.deepEqual(entries.map(pin), pins, "Changed source");
      approvals(dirname(ordered[0].file), entries);
    };
    verify();
    const finish = await action(pins);
    verify();
    return finish();
  } finally {
    for (const db of locked.reverse()) db.close();
    for (const fd of descriptors) closeSync(fd);
  }
}
