import { spawnSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { reviewOnMac } from "../../server/agents/mac-review.ts";
import { inboxFixture } from "../unit/lessons/inbox/fixture.ts";
import { seedReview } from "./lesson-fixture.mjs";

// Run this function in a second copy of the bundled Node, with the app's name
// as argv[0]. Give the script a genuine offer and keep its input open. Even
// an interactive script ready to echo a fresh nonce must never get a card.
function impersonate() {
  const { spawn } = process.getBuiltinModule("node:child_process");
  const { readFileSync } = process.getBuiltinModule("node:fs");
  const { open, choice } = JSON.parse(readFileSync(0, "utf8"));
  const child = spawn(
    process.execPath,
    ["--disable-warning=ExperimentalWarning", process.argv[1], "lesson-review"],
    {
      stdio: ["pipe", "pipe", "ignore"],
      timeout: 20000,
      killSignal: "SIGKILL",
    },
  );
  let output = "";
  child.stdin.on("error", () => {});
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (chunk) => {
    if (output.length > 65536) return;
    output += chunk;
    if (!output.includes("\n") || child.stdin.writableEnded) return;
    try {
      const { nonce } = JSON.parse(output.split("\n", 1)[0]);
      child.stdin.end(JSON.stringify({ nonce, choice }) + "\n");
    } catch {
      child.stdin.end();
    }
  });
  child.on("close", (code) => {
    process.exitCode = code === 1 && !output ? 0 : 1;
  });
  child.stdin.write(JSON.stringify(open) + "\n");
}

export async function verifyLessonChild(bundle) {
  const contents = join(realpathSync(bundle), "Contents");
  const node = join(contents, "Helpers/node");
  const app = join(contents, "MacOS/ProjectMemory");
  const cli = join(contents, "Resources/engine/server/cli.ts");
  let cleanup;
  let phase = "fixture";
  try {
    const fixture = inboxFixture({
      after(fn) {
        cleanup = fn;
      },
    });
    const { home, repo, root } = fixture;
    await seedReview(fixture);
    const file = join(home, repo.project + ".sqlite");
    const before = readFileSync(file);
    const options = {
      cwd: "/",
      env: { PATH: "/usr/bin:/bin", HOME: root, PROJECT_MEMORY_HOME: home },
      timeout: 25000,
      killSignal: "SIGKILL",
      maxBuffer: 65536,
      stdio: ["pipe", "pipe", "pipe"],
    };
    function refused(executable, args, frame) {
      const result = spawnSync(executable, args, {
        ...options,
        input: JSON.stringify(frame) + "\n",
      });
      if (
        result.error ||
        result.signal ||
        result.status !== 1 ||
        result.stdout.length ||
        (result.stderr.length &&
          String(result.stderr).trim() !==
            "Project Memory unavailable. Check project, policy, session and input.")
      )
        throw Error("Direct lesson request was not refused cleanly");
    }
    const command = [
      "--disable-warning=ExperimentalWarning",
      cli,
      "lesson-review",
    ];
    for (const kind of ["pending", "saved"]) {
      const list = {
        action: "list",
        kind,
        checkout: repo.root,
        source: home,
        page: 0,
      };
      const { data } = await reviewOnMac(list);
      const { binding, checkoutId, revisionId, value } = data;
      const [
        { ref, operation, symptom, problem, fix, check, agents, sameRevision },
      ] = value.items;
      const open = {
        ...list,
        action: "open",
        binding,
        checkoutId,
        revisionId,
        ref,
      };
      const card = { operation, symptom, problem, fix, check };
      phase = kind + " list";
      refused(node, command, list);
      phase = kind + " open";
      refused(node, command, open);
      refused(node, [...command, "--approve"], open);
      for (const choice of kind === "pending"
        ? [{ action: "save", ...card }, { action: "dismiss" }]
        : [{ action: "forget" }]) {
        phase = choice.action + " injection";
        refused(node, command, { ...open, approved: true, choice });
        phase = choice.action + " impersonation";
        const attempt = spawnSync(
          node,
          ["-e", "(" + impersonate + ")()", cli],
          {
            ...options,
            argv0: app,
            input: JSON.stringify({ open, choice }),
          },
        );
        if (
          attempt.error ||
          attempt.signal ||
          attempt.status !== 0 ||
          attempt.stdout.length
        )
          throw Error("A script reached the private lesson channel");
      }
      if (kind === "pending") {
        const panel = {
          kind,
          project: repo.name,
          checkout: repo.root,
          folder: home,
          ...card,
          agents,
          sameRevision,
        };
        phase = "retired panel";
        refused(app, ["--lesson-panel"], panel);
        refused(app, ["--lesson-panel", "save"], panel);
        phase = "standalone host check";
        refused(app, ["--check-lesson-host"], open);
        refused(app, ["--check-lesson-host", "approve"], open);
      }
    }
    phase = "storage";
    if (!before.equals(readFileSync(file)))
      throw Error("A direct request changed storage");
  } catch {
    // Do not put inputs, private identifiers, child output or paths in diagnostics.
    throw Error("Native lesson channel refusal check failed at " + phase);
  } finally {
    cleanup?.();
  }
}
