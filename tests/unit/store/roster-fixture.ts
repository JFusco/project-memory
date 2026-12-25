import assert from "node:assert/strict";
import { realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { digest } from "../../../server/projects/identity.ts";
import { physicalFiles } from "../../../server/store/file.ts";

// Seed an earlier or intentionally unsupported body in an existing synthetic
// installation. Give it a valid physical checksum so decoding is exercised.
export function writeFixtureRoster(directory: string, body: string) {
  const file = join(
    directory,
    digest("private-proposal-roster-v1") + ".sqlite",
  );
  assert.ok(file.startsWith(realpathSync(tmpdir()) + sep));
  assert.equal(realpathSync(file), file);
  const db = new DatabaseSync(file);
  try {
    const physical = physicalFiles(directory, file);
    const checksum = digest(JSON.stringify([physical, body]));
    const row = db
      .prepare("UPDATE roster SET body=?, checksum=? WHERE id=1")
      .run(body, checksum);
    assert.equal(row.changes, 1);
  } finally {
    db.close();
  }
}
