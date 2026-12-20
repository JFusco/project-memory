import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Never target an existing checkout, activate a client or use a default store.
if (process.argv.length !== 3 || process.argv[2] !== "--synthetic")
  throw Error("Use --synthetic for a new disposable demo");
process.umask(0o077);
const root = realpathSync(mkdtempSync(join(tmpdir(), "pm-demo-")));
const cwd = join(root, "Demo");
const skill = join(cwd, ".cursor/skills/project-memory");
const home = join(root, "data");
const cli = fileURLToPath(new URL("../../server/cli.ts", import.meta.url));
const render = fileURLToPath(new URL("../desktop-skill.mjs", import.meta.url));
const env = { PATH: process.env.PATH, HOME: root };
mkdirSync(join(skill, "scripts"), { recursive: true });
const git = (...args) => execFileSync("git", args, { cwd, env });
git("init", "-q");
appendFileSync(join(cwd, ".git/info/exclude"), ".cursor/\n");
writeFileSync(join(cwd, "README.md"), "# Synthetic handoff exercise\n");
git("add", "README.md");
git(
  "-c",
  "user.name=Fixture",
  "-c",
  "user.email=demo@example.invalid",
  "commit",
  "-qm",
  "Start demo",
);
execFileSync(
  process.execPath,
  ["--disable-warning=ExperimentalWarning", cli, "enable"],
  {
    cwd,
    env: { ...env, PROJECT_MEMORY_HOME: home },
  },
);
writeFileSync(
  join(skill, "SKILL.md"),
  execFileSync(process.execPath, [render], { env }),
);
const quote = (value) => "'" + value.replaceAll("'", "'\\''") + "'";
writeFileSync(
  join(skill, "scripts/review"),
  [
    "#!/bin/sh",
    "set -eu",
    "umask 077",
    'case "$#:${1-}" in 0:|1:save) ;; *) exit 2;; esac',
    'test "$(pwd -P)" = ' + quote(cwd),
    "exec /usr/bin/env -i PATH=/usr/bin:/bin PROJECT_MEMORY_HOME=" +
      quote(home) +
      " " +
      quote(process.execPath) +
      " --disable-warning=ExperimentalWarning " +
      quote(cli) +
      ' ask --isolated "$@"',
    "",
  ].join("\n"),
  { mode: 0o700, flag: "wx" },
);
console.log(cwd);
