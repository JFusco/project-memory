import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { statSync, symlinkSync } from "node:fs";
import { storage } from "../../../server/privacy/storage.ts";
import { fixture } from "../../fixture.ts";
test("storage rejects repository paths and symbolic links", (t) => {
  const { home, repo, root } = fixture(t);
  const link = join(root, "link");
  symlinkSync(home, link);
  assert.throws(() => storage(link));
  assert.throws(() => storage(join(repo.root, "storage"), true));
  assert.equal(statSync(home).mode & 0o777, 0o700);
  assert.equal(
    statSync(join(home, repo.project + ".sqlite")).mode & 0o777,
    0o600,
  );
});
