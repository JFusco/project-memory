import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { desktopHost } from "../../../../server/agents/codex/desktop-host.ts";

test("the bundled server must be a direct child of the Mac Desktop helper", () => {
  const root = "/Applications/ChatGPT.app/Contents/";
  const paths = [
    root + "Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex",
    root +
      "Frameworks/Codex Framework.framework/Versions/159.0.8154.113/Helpers/Codex (Aperitif).app/Contents/MacOS/Codex (Aperitif)",
    root + "MacOS/ChatGPT",
  ];
  for (const changed of [-1, 0, 1, 2]) {
    assert.equal(
      desktopHost(10, (pid) => ({
        parent: pid + 1,
        path: changed === pid - 10 ? "/bin/zsh" : paths[pid - 10],
      })),
      changed === -1,
    );
  }
  assert.equal(
    desktopHost(1, () => assert.fail()),
    false,
  );
  assert.equal(
    desktopHost(10, () => {
      throw Error();
    }),
    false,
  );
});

test("Desktop review skills require explicit invocation and an ordinary CLI cannot start a review", () => {
  const dir = "skills/project-memory-resume/";
  assert.match(
    readFileSync(dir + "agents/openai.yaml", "utf8"),
    /^  allow_implicit_invocation: false$/m,
  );
  const skill = readFileSync(dir + "SKILL.md", "utf8");
  assert.match(
    skill,
    /project_memory_review[\s\S]*prepare_resume[\s\S]*number[\s\S]*resume_saved/,
  );
  assert.doesNotMatch(
    skill,
    /choose_task|list_tasks|resume_example|autosave|pbpaste|pbcopy/,
  );
  const save = "skills/project-memory-save/";
  assert.match(
    readFileSync(save + "agents/openai.yaml", "utf8"),
    /^  allow_implicit_invocation: false$/m,
  );
  const instructions = readFileSync(save + "SKILL.md", "utf8");
  assert.match(
    instructions,
    /prepare_save[\s\S]*propose_save[\s\S]*project_memory_save/,
  );
  assert.doesNotMatch(
    instructions,
    /choose_task|list_tasks|resume_saved|autosave|pbpaste|pbcopy/,
  );
  const progress = "skills/project-memory-progress/";
  assert.match(
    readFileSync(progress + "agents/openai.yaml", "utf8"),
    /^  allow_implicit_invocation: false$/m,
  );
  const progressInstructions = readFileSync(progress + "SKILL.md", "utf8");
  assert.match(
    progressInstructions,
    /prepare_progress[\s\S]*start_progress[\s\S]*draft_progress[\s\S]*stop_progress/,
  );
  assert.doesNotMatch(
    progressInstructions,
    /choose_task|list_tasks|resume_saved|autosave|pbpaste|pbcopy/,
  );
  for (const action of ["desktop-resume", "desktop-save", "desktop-progress"])
    for (const args of [[], ["--isolated"], ["--isolated", "yes"]]) {
      const child = spawnSync(
        process.execPath,
        [
          "--disable-warning=ExperimentalWarning",
          resolve("server/cli.ts"),
          action,
          ...args,
        ],
        {
          env: { PATH: process.env.PATH, PROJECT_MEMORY_HOME: "/missing" },
          encoding: "utf8",
          timeout: 10000,
        },
      );
      assert.equal(child.status, 1);
      assert.equal(child.stdout, "");
      assert.match(child.stderr, /Project Memory unavailable/);
    }
});
