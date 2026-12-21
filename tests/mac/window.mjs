import { fixture } from "../fixture.ts";
import { configure } from "../../server/projects/configure.ts";
import { setPermission } from "../../server/projects/grants.ts";
import { access } from "../../server/store/access.ts";
import { localReview } from "../../server/sessions/local-review.ts";
import { proposal } from "../../server/sessions/proposal.ts";
import { bind } from "../../server/sessions/bind.ts";
import { operate } from "../../server/sessions/operate.ts";
import { join, resolve } from "node:path";
import { writeFileSync, mkdtempSync, realpathSync } from "node:fs";
import { execFileSync } from "node:child_process";
const [bundle, destination] = process.argv.slice(2);
if (!bundle || !destination || process.platform !== "darwin")
  throw Error("Supply the Mac app path and a new screenshot folder.");
const shots = realpathSync(mkdtempSync(resolve(destination) + "-"));
let cleanup;
const f = fixture(
  {
    after(fn) {
      cleanup = fn;
    },
  },
  false,
);
try {
  const repo = f.init("Calendar"),
    saved = join(f.root, "Saved"),
    activity = join(f.root, "Activity");
  configure(saved, repo, false);
  configure(activity, repo, true);
  for (const [home, agent] of [
    [saved, "codex-desktop"],
    [saved, "claude"],
    [activity, "cursor"],
  ]) {
    access(home, repo.project, (s) =>
      setPermission(s, { ...repo, agent, provider: "fixture" }, true),
    );
  }
  for (const [title, decision, next] of [
    ["Calendar review", "Use local dates.", "Check month end."],
    [
      "Keyboard navigation",
      "Keep focus on the selected day.",
      "Check the <button> label.",
    ],
    [
      "Weekend reminders",
      "Send reminders on Friday.",
      "Test the Monday schedule.",
    ],
  ]) {
    const review = localReview(saved, repo, Date.now);
    try {
      const c = review.select("new");
      c.save(
        proposal(c.label, {
          title,
          decision,
          next,
          evidence: "The calendar uses the selected time zone.",
          verification: "The weekend and holiday checks passed.",
        }),
        () => true,
      );
    } finally {
      review.close();
    }
  }
  for (const [agent, task, num] of [
    ["claude", "holidays", 4],
    ["codex", "calendar", 5],
    ["cursor", "keyboard", 2],
  ]) {
    const session = access(
      activity,
      repo.project,
      (s) =>
        bind(s, repo, task, agent, "fixture-" + task, "interactive").session,
    );
    for (let i = 0; i < num; i++)
      access(activity, repo.project, (s) =>
        operate(s, repo, session, "observe", {
          mode: "interactive",
          kind: "prompt",
          agent,
          native: "fixture-" + task,
          eventId: "event" + i,
          prompt: "Test " + task + " for December " + (11 + i),
        }),
      );
  }
  writeFileSync(join(f.root, "purpose"), "Project Memory Mac window tests");
  const probe = join(f.root, "probe");
  execFileSync(
    "xcrun",
    [
      "swiftc",
      "-parse-as-library",
      "-target",
      "arm64-apple-macosx15.0",
      ...[
        "Bridge",
        "Dashboard",
        "LocalAssets",
        "Reader",
        "Reply",
        "Selection",
        "Window",
      ].map((name) => "scripts/mac/dashboard/Native/" + name + ".swift"),
      "tests/mac/WindowCheck.swift",
      "-o",
      probe,
    ],
    { timeout: 120000 },
  );
  execFileSync(probe, [realpathSync(join(bundle, "Contents")), f.root, shots], {
    stdio: "inherit",
    timeout: 120000,
  });
  console.log("Synthetic window captures", shots);
} finally {
  cleanup();
}
