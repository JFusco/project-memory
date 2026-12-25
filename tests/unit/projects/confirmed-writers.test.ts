import assert from "node:assert/strict";
import { mkdirSync, readdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { confirmedWriters } from "../../../server/projects/confirmed-writers.ts";
import { setProposalWriter } from "../../../server/projects/proposal-writers.ts";
import { access } from "../../../server/store/access.ts";
import {
  registrations,
  encodeRoster,
} from "../../../server/projects/proposal-registry.ts";
import { withRoster } from "../../../server/store/proposal-roster.ts";
import { enrollment } from "./proposal-fixture.ts";

for (const difference of ["missing", "extra", "rotated"]) {
  test(`private saves reject ${difference} installation approvals without repair`, (t) => {
    const { directory, home, repo, origin, change, connect, raw, stored } =
      enrollment(t);
    change("apply", ["claude"]);
    connect()(
      raw,
      () => true,
      () => true,
    );
    const agent = difference === "extra" ? "grok" : "claude";
    access(home, repo.project, (s) =>
      setProposalWriter(
        s,
        { ...origin, agent, provider: "pm.local." + agent },
        difference !== "missing",
      ),
    );
    const before = stored();
    assert.throws(
      () =>
        withRoster(directory, false, (lock) =>
          access(home, repo.project, (s) =>
            confirmedWriters(directory, lock, origin, s),
          ),
        ),
      /Approval unavailable/,
    );
    assert.deepEqual(stored(), before);
  });
}

test("a replacement for the installation directory invalidates even an absent roster", (t) => {
  const { directory, home, repo, origin, stored } = enrollment(t);
  assert.throws(
    () =>
      withRoster(directory, false, (lock) =>
        access(home, repo.project, (s) => {
          const verify = confirmedWriters(directory, lock, origin, s);
          renameSync(directory, directory + "-old");
          mkdirSync(directory, { mode: 0o700 });
          verify();
        }),
      ),
    /Approval unavailable/,
  );
  assert.equal(stored().installed, false);
});

test("a registry appearing under an absent lock invalidates the first save", (t) => {
  const { directory, home, repo, origin, stored } = enrollment(t);
  withRoster(directory, true, (lock) => assert.equal(lock.body, "[]"));
  const path = join(directory, readdirSync(directory)[0]);
  renameSync(path, path + "-held");
  assert.throws(
    () =>
      withRoster(directory, false, (lock) =>
        access(home, repo.project, (s) => {
          const verify = confirmedWriters(directory, lock, origin, s);
          renameSync(path + "-held", path);
          verify();
        }),
      ),
    /Roster changed/,
  );
  assert.equal(stored().installed, false);
});

test("the final check rejects a sibling that vanishes after installation", (t) => {
  const { directory, home, root, repo, git, origin, change, stored } =
    enrollment(t);
  const sibling = join(root, "second");
  git("-C", repo.root, "worktree", "add", "--detach", sibling);
  change("apply", ["grok"], sibling);
  const before = stored();
  assert.throws(
    () =>
      withRoster(directory, false, (lock) =>
        access(home, repo.project, (s) => {
          const verify = confirmedWriters(directory, lock, origin, s);
          renameSync(sibling, sibling + "-old");
          verify();
        }),
      ),
    /Approval unavailable/,
  );
  assert.deepEqual(stored(), before);
});

test("a registry entry cannot make Desktop a writer", (t) => {
  const { directory, home, repo, origin, change, stored } = enrollment(t);
  change("apply", ["claude"]);
  withRoster(directory, true, (lock) => {
    const list = registrations(lock.body);
    list[0].active = ["codex-desktop"];
    list[0].writers[0].route = "codex-desktop";
    lock.publish(encodeRoster(list));
  });
  assert.throws(
    () =>
      withRoster(directory, false, (lock) =>
        access(home, repo.project, (s) =>
          confirmedWriters(directory, lock, origin, s),
        ),
      ),
    /Approval unavailable/,
  );
  assert.equal(stored().installed, false);
});
