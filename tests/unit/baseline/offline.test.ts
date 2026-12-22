import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { writeFileSync, readFileSync, renameSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fixture } from "../../fixture.ts";
import { identity } from "../../../server/projects/identity.ts";
import { access } from "../../../server/store/access.ts";
import { approve } from "../../../server/baseline/approve.ts";
import { dashboard } from "../../../server/viewer/dashboard.ts";

test("offline baseline checks preserve current facts and withhold stale state", (t) => {
  const { repo, root, home, git } = fixture(t);
  const commit = (file: string, text: string) => {
    writeFileSync(join(repo.root, file), text);
    git("-C", repo.root, "add", file);
    git("-C", repo.root, "commit", "-qm", "fixture");
  };
  commit("README.md", "Sample project");
  const head = identity(repo.root);
  const rows = [
    { section: "architecture", text: "Local processing", source: "README.md" },
    { section: "state", text: "Initial state", source: "README.md" },
  ];
  access(home, repo.project, (s) => approve(s, head, head.revision, rows));
  const request = { action: "baseline", checkout: repo.root, source: home };
  const view = () =>
    dashboard(request).data?.value as {
      current: boolean;
      text?: string;
      reason?: string;
    }[];
  assert.deepEqual(
    view().map((r) => r.current),
    [true, true],
  );
  commit("source.txt", "New state");
  assert.deepEqual(
    view().map((r) => r.current),
    [true, false],
  );
  assert.equal(view()[1].text, undefined);
  const trace = join(root, "calls");
  const path = process.env.PATH;
  writeFileSync(
    join(root, "git"),
    `#!/bin/sh
test "$GIT_OPTIONAL_LOCKS" = 0 && test "$GIT_NO_LAZY_FETCH" = 1 &&
test "\${GIT_ALLOW_PROTOCOL-unset}" = "" && test "$GIT_TERMINAL_PROMPT" = 0 || exit 1
printf "%s|%s\\n" "$PWD" "$*" >> "\${PATH%%:*}/calls"
PATH="\${PATH#*:}" exec git "$@"
`,
    { mode: 0o700 },
  );
  const result = spawnSync(
    process.execPath,
    ["--disable-warning=ExperimentalWarning", "server/cli.ts", "dashboard"],
    {
      input: JSON.stringify(request),
      encoding: "utf8",
      env: { PATH: root + ":" + path },
    },
  );
  assert.equal(JSON.parse(result.stdout).data.value[0].text, rows[0].text);
  for (const line of readFileSync(trace, "utf8").trim().split("\n")) {
    const [cwd, args] = line.split("|");
    assert.equal(cwd, repo.root);
    assert(!args.includes(root));
    assert(!args.includes("README.md"));
    assert(!/[a-f0-9]{40}/.test(args));
  }
  commit("README.md", "Revised");
  assert.equal(view()[0].reason, "changed");
  assert.equal(view()[0].text, undefined);
  // A missing tip on a partial checkout must not invoke a remote.
  const tip = identity(repo.root).revision;
  const marker = join(root, "fetched");
  const helper = join(root, "git-remote-example");
  writeFileSync(helper, `#!/bin/sh\ntouch "\${PATH%%:*}/fetched"\nexit 1\n`, {
    mode: 0o700,
  });
  git("-C", repo.root, "config", "remote.origin.url", "example::test");
  git("-C", repo.root, "config", "remote.origin.promisor", "true");
  renameSync(
    join(repo.root, ".git/objects", tip.slice(0, 2), tip.slice(2)),
    join(root, "tip"),
  );
  const refused = spawnSync(
    process.execPath,
    ["--disable-warning=ExperimentalWarning", "server/cli.ts", "dashboard"],
    {
      input: JSON.stringify(request),
      encoding: "utf8",
      env: { PATH: root + ":" + path },
      timeout: 15000,
    },
  );
  assert.equal(JSON.parse(refused.stdout).ok, false);
  assert.throws(() => readFileSync(marker), /ENOENT/);
});

test("missing historical revisions withhold only the stale baseline rows", (t) => {
  const { repo, root, home, git } = fixture(t);
  writeFileSync(join(repo.root, "README.md"), "Sample project");
  git("-C", repo.root, "add", "README.md");
  git("-C", repo.root, "commit", "-qm", "reviewed");
  const head = identity(repo.root);
  access(home, repo.project, (s) =>
    approve(s, head, head.revision, [
      {
        section: "architecture",
        text: "Local processing",
        source: "README.md",
      },
      { section: "state", text: "Initial state", source: "README.md" },
    ]),
  );
  git("-C", repo.root, "checkout", "--orphan", "rewritten");
  git("-C", repo.root, "commit", "-qm", "replacement");
  const current = identity(repo.root);
  access(home, repo.project, (s) =>
    approve(s, current, current.revision, [
      { section: "boundaries", text: "Local only", source: "README.md" },
    ]),
  );
  renameSync(
    join(
      repo.root,
      ".git/objects",
      head.revision.slice(0, 2),
      head.revision.slice(2),
    ),
    join(root, "pruned"),
  );
  const reply = dashboard({
    action: "baseline",
    checkout: repo.root,
    source: home,
  });
  assert(reply.ok && reply.data);
  assert.deepEqual(reply.data.value, [
    {
      section: "architecture",
      source: "README.md",
      revision: head.revision.slice(0, 12),
      current: false,
      reason: "history",
    },
    {
      section: "boundaries",
      source: "README.md",
      revision: current.revision.slice(0, 12),
      current: true,
      text: "Local only",
    },
    {
      section: "state",
      source: "README.md",
      revision: head.revision.slice(0, 12),
      current: false,
      reason: "state",
    },
  ]);
});
