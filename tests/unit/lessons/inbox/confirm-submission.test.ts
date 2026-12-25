import assert from "node:assert/strict";
import { copyFileSync, renameSync } from "node:fs";
import { test } from "node:test";
import { connectConfirmedWriter } from "../../../../server/lessons/inbox/delivery.ts";
import { setProposalWriter } from "../../../../server/projects/proposal-writers.ts";
import { access } from "../../../../server/store/access.ts";
import { storeFile } from "../../../../server/store/file.ts";
import { enrollment } from "../../projects/proposal-fixture.ts";

const yes = () => true;

test("a refused delivery consumes the decision and cannot be retried", (t) => {
  const { directory, repo, raw, change, builds, stored } = enrollment(t);
  change("apply", ["grok"]);
  const prepare = connectConfirmedWriter(
    directory,
    repo.root,
    "grok",
    builds.grok,
  );
  const send = prepare(raw, () => true);
  assert.ok(send);
  const until = performance.now() + 2500;
  assert.throws(() => send(() => false, yes, until), /Client changed/);
  assert.throws(() => send(yes, yes, until), /Confirmation consumed/);
  assert.equal(stored().installed, false);
});

test("a copied database cannot inherit the operator's decision", (t) => {
  const { directory, repo, home, change, builds, raw, stored } = enrollment(t);
  change("apply", ["grok"]);
  const prepare = connectConfirmedWriter(
    directory,
    repo.root,
    "grok",
    builds.grok,
  );
  const { file } = storeFile(home, repo.project, false);
  let replaced = false;
  assert.throws(
    () =>
      prepare(raw, () => {
        renameSync(file, file + ".original");
        copyFileSync(file + ".original", file);
        replaced = true;
        return true;
      }),
    /Selection changed/,
  );
  assert.equal(replaced, true);
  assert.equal(stored().installed, false);
});

test("an interrupted revocation prevents both an open and a later preview from writing", (t) => {
  const f = enrollment(t);
  f.change("apply", ["claude", "grok"]);
  f.connect("claude")(f.raw, yes, yes);
  const before = f.stored().copies;
  assert.equal(before.length, 1);
  const prepare = connectConfirmedWriter(
    f.directory,
    f.repo.root,
    "grok",
    f.builds.grok,
  );
  let prompts = 0;
  const prompt = () => {
    prompts++;
    access(f.home, f.repo.project, (s) =>
      setProposalWriter(
        s,
        { ...f.origin, agent: "grok", provider: "pm.local.grok" },
        false,
      ),
    );
    return true;
  };
  const next = {
    ...f.raw,
    fix: "Follow each page marker until the final page",
  };
  assert.throws(() => prepare(next, prompt), /Approval unavailable/);
  assert.throws(() => prepare(next, prompt), /Approval unavailable/);
  assert.equal(prompts, 1);
  assert.deepEqual(f.stored().copies, before);
});
