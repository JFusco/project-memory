import { execFileSync } from "node:child_process";
import { realpathSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { identity } from "../server/projects/identity.ts";
import { configure } from "../server/projects/configure.ts";
import { access } from "../server/store/access.ts";
import { bind } from "../server/sessions/bind.ts";
import { operate } from "../server/sessions/operate.ts";
export function fixture(t: TestContext, events = true) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "pm-")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const home = join(root, "data");
  const git = (...args: string[]) =>
    execFileSync(
      "git",
      [
        "-c",
        "user.name=Fixture",
        "-c",
        "user.email=demo@example.org",
        "-c",
        "commit.gpgsign=false",
        "-c",
        "core.hooksPath=/dev/null",
        ...args,
      ],
      {
        cwd: root,
        stdio: "ignore",
        env: Object.fromEntries(
          Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")),
        ),
      },
    );
  const init = (name: string) => {
    git("init", "-q", name);
    git("-C", name, "commit", "--allow-empty", "-qm", "fixture");
    return identity(join(root, name));
  };
  const repo = init("demo");
  configure(home, repo, events);
  const start = (task: string, agent: string, native: string, source = repo) =>
    access(
      home,
      source.project,
      (s) => bind(s, source, task, agent, native, "interactive").session,
    );
  const key = start("mobile", "claude", "first");
  const run = (
    action: string,
    input: Record<string, unknown> = {},
    user = key,
    source = repo,
  ) =>
    access(home, source.project, (s) =>
      operate(s, source, user, action, input),
    );
  return { home, root, repo, key, git, start, init, run };
}
