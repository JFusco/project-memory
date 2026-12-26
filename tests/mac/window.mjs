import { slowCodex } from "./codex-proposal.mjs";
import { confirmation } from "./confirmation.mjs";
import { signDriver } from "./lesson-driver.mjs";
import { unassignedDriver } from "./unassigned-driver.mjs";
import { inventoryReader } from "./lesson-inventory.mjs";
import { verifyLessonLocation } from "./lesson-location.mjs";
import { seedReview } from "./lesson-fixture.mjs";
import { proposalDriver } from "./proposal-driver.mjs";
import { verifyLessonChild } from "./lesson-child.mjs";
import { proofFixture } from "../unit/lessons/proof.ts";
import { example as observation } from "../unit/lessons/fixture.ts";
import { randomUUID } from "node:crypto";
import { identity } from "../../server/projects/identity.ts";
import { approve } from "../../server/baseline/approve.ts";
import { fixture } from "../fixture.ts";
import { configure } from "../../server/projects/configure.ts";
import { setPermission } from "../../server/projects/grants.ts";
import { access } from "../../server/store/access.ts";
import { localReview } from "../../server/sessions/local-review.ts";
import { proposal } from "../../server/sessions/proposal.ts";
import { bind } from "../../server/sessions/bind.ts";
import { operate } from "../../server/sessions/operate.ts";
import { join, resolve } from "node:path";
import {
  constants,
  cpSync,
  unlinkSync,
  writeFileSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
const [bundle, destination] = process.argv.slice(2);
if (!bundle || !destination || process.platform !== "darwin")
  throw Error("Supply the Mac app path and a new screenshot folder.");
const shots = realpathSync(mkdtempSync(resolve(destination) + "-"));
await verifyLessonLocation();
await verifyLessonChild(realpathSync(bundle));
if (!process.argv[4]) {
  await confirmation(bundle);
  await slowCodex(bundle);
}
let cleanup, closeLesson;
const f = fixture(
  {
    after(fn) {
      cleanup = fn;
    },
  },
  false,
);
try {
  const example = proofFixture({
    after(fn) {
      closeLesson = fn;
    },
  });
  if (example.submit() !== "candidate" || example.verify() !== "verified")
    throw Error("Synthetic lesson unavailable");
  const writer = example.open();
  const second = {
    ...observation,
    attemptId: randomUUID(),
    failed: "The last row was missing without a line break",
    resolution: "Read the final row at the end of the file",
    reportedCheck: "All rows imported with and without a final line break",
  };
  const repeat = writer.session.call("autosave", {
    title: "Import file rows",
    receipt: writer.choose(writer.list().start).receipt,
    failed: second.failed,
    decision: second.resolution,
    verification: second.reportedCheck,
    next: "Compare the row count",
  });
  if (
    example.submit(second, {
      owner: writer.c,
      task: writer.session.task,
      version: repeat.version,
    }) !== "candidate"
  )
    throw Error("Synthetic repeat unavailable");
  const relay = await proposalDriver(bundle, f.root, example);
  await seedReview(example, relay.submit);
  const support = join(
    f.root,
    "OverviewHome",
    "Library",
    "Application Support",
  );
  mkdirSync(support, { recursive: true });
  configure(join(support, "Project Memory"), f.init("Atlas"), true);
  configure(join(support, "Project Memory"), f.init("Paused"), false);
  const project = f.init("Calendar");
  writeFileSync(
    join(project.root, "README.md"),
    "Calendar dates use the local time zone.",
  );
  f.git("-C", project.root, "add", "README.md");
  f.git("-C", project.root, "commit", "-qm", "docs");
  const repo = identity(project.root),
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
  access(activity, repo.project, (s) =>
    approve(s, repo, repo.revision, [
      {
        section: "conventions",
        source: "README.md",
        text: "Use the local time zone for calendar dates.",
      },
      {
        section: "state",
        source: "README.md",
        text: "The first calendar release is in review.",
      },
    ]),
  );
  f.git(
    "-C",
    repo.root,
    "worktree",
    "add",
    "--detach",
    join(f.root, "Reminders"),
  );
  const sibling = identity(join(f.root, "Reminders"));
  for (const [task, agent, count, topic] of [
    ["layout", "claude", 4, "Check mobile layout"],
    ["theme", "cursor", 3, "Review color contrast"],
    ["navigation", "codex", 4, "Fix menu navigation"],
    ["focus", "claude", 3, "Check keyboard focus"],
    ["focus", "codex", 2, "Check keyboard focus"],
  ]) {
    const native = agent + "-" + task;
    access(activity, repo.project, (s) => {
      const session = bind(
        s,
        sibling,
        task,
        agent,
        native,
        "interactive",
      ).session;
      const send = (kind, eventId, values = {}) =>
        operate(s, sibling, session, "observe", {
          mode: "interactive",
          agent,
          native,
          kind,
          eventId,
          ...values,
        });
      for (let i = 0; i < count; i++)
        send("prompt", "prompt-" + i, { prompt: topic });
      send("prompt", "empty", { prompt: "" });
      send("tool", "tool", { tool: "Read" });
      send("stop", "stop");
      operate(s, sibling, session, "checkpoint", {
        decision: "Keep the existing behavior.",
        next: topic + " again.",
      });
    });
  }
  writeFileSync(join(f.root, "purpose"), "Project Memory Mac window tests");
  const clientCheck = join(f.root, "proposal-client-check");
  execFileSync(
    "xcrun",
    [
      "swiftc",
      "-parse-as-library",
      "-target",
      "arm64-apple-macosx15.0",
      ...["", "Grok", "Installation", "Mode", "Process", "Signature"].map(
        (name) =>
          "scripts/mac/dashboard/Native/ProposalClient" + name + ".swift",
      ),
      "tests/mac/ProposalClientCheck.swift",
      "tests/mac/ProposalGrokCheck.swift",
      "-o",
      clientCheck,
    ],
    { timeout: 360000 },
  );
  execFileSync(clientCheck, [], { timeout: 30000, stdio: "inherit" });
  const app = join(f.root, "probe", "Project Memory.app");
  cpSync(realpathSync(bundle), app, {
    recursive: true,
    mode: constants.COPYFILE_FICLONE,
  });
  const probe = join(app, "Contents/MacOS/ProjectMemory");
  unlinkSync(probe);
  execFileSync(
    "xcrun",
    [
      "swiftc",
      "-parse-as-library",
      "-target",
      "arm64-apple-macosx15.0",
      ...[
        "Activity",
        "Bridge",
        "DashboardMessages",
        "NavigationWindow",
        "SwipeFeedback",
        "PanelIntro",
        "CodexDesktopInstallation",
        "CursorInstallation",
        "Dashboard",
        "DesktopDraftClient",
        "DesktopEnrollment",
        "DesktopSettings",
        "DesktopSettingsActions",
        "DesktopSettingsView",
        "LocalAssets",
        "Reader",
        "Reply",
        "Lessons",
        "LessonPanel",
        "LessonPanelHeader",
        "LessonPanelDestination",
        "LessonMeasurement",
        "LessonPanelColors",
        "LessonPanelActions",
        "LessonLocation",
        "LessonReceipt",
        "LessonPanelInput",
        "LessonPanelPicker",
        "LessonPanelSurface",
        "LessonPanelLayout",
        "LessonPanelText",
        "LessonReview",
        "LessonOffer",
        "LessonWorkspace",
        "LessonChannel",
        "LessonPeer",
        "GrokApplication",
        "GrokConfirmation",
        "GrokPrompt",
        "ProposalClient",
        "ProposalClientGrok",
        "ProposalClientInstallation",
        "ProposalClientMode",
        "ProposalClientProcess",
        "ProposalClientSignature",
        "ProposalEnrollment",
        "ProposalExchange",
        "ProposalLaunch",
        "ProposalSettings",
        "ProposalSettingsActions",
        "ProposalSettingsView",
        "Selection",
        "LessonPairs",
        "LessonCountReader",
        "RememberedLessons",
        "WindowProjects",
        "CaptureOverview",
        "SignedInstallation",
        "UnassignedReview",
        "UnassignedView",
        "UnassignedSection",
        "UnassignedInput",
        "UnassignedPage",
        "UnassignedExchange",
        "UnassignedDestination",
        "Window",
      ].map((name) => "scripts/mac/dashboard/Native/" + name + ".swift"),
      "scripts/mac/DashboardBundle.swift",
      "tests/mac/DriverIdentity.swift",
      "tests/mac/WindowCheck.swift",
      "tests/mac/RememberedCheck.swift",
      "tests/mac/ConnectionPanelCheck.swift",
      "tests/mac/GrokConfirmationCheck.swift",
      "tests/mac/GrokPreviewCheck.swift",
      "tests/mac/ProposalConfirmationCheck.swift",
      "tests/mac/UnassignedCheck.swift",
      "tests/mac/UnassignedConfirmationCheck.swift",
      "tests/mac/UnassignedInputCheck.swift",
      "tests/mac/UnassignedBridgeCheck.swift",
      "tests/mac/ProposalSettingsCheck.swift",
      "tests/mac/DesktopEnrollmentCheck.swift",
      "tests/mac/DesktopSettingsCheck.swift",
      "tests/mac/DesktopRevocationCheck.swift",
      "tests/mac/ProjectReadCheck.swift",
      "tests/mac/LessonPanelCheck.swift",
      "tests/mac/LessonPresentationCheck.swift",
      "tests/mac/LessonMeasurementCheck.swift",
      "tests/mac/LessonReviewCheck.swift",
      "tests/mac/LessonChannelCheck.swift",
      "tests/mac/LessonInterruptionCheck.swift",
      "tests/mac/NavigationCheck.swift",
      "tests/mac/ClientCheck.swift",
      "tests/mac/AdHocApp.swift",
      "tests/mac/CodexDesktopFixture.swift",
      "tests/mac/DesktopDraftExchangeCheck.swift",
      "tests/mac/CursorFixture.swift",
      "tests/mac/InstallationCard.swift",
      "tests/mac/CursorCheck.swift",
      "-o",
      probe,
    ],
    { timeout: 360000 },
  );
  const deadline = process.argv[4] === "--review-timeout";
  const args = [
    realpathSync.native(join(app, "Contents")),
    realpathSync.native(f.root),
    realpathSync.native(shots),
    realpathSync.native(example.repo.root),
    realpathSync.native(example.home),
    example.repo.tree.slice(0, 12),
    realpathSync.native(join(bundle, "Contents")),
    deadline ? "timeout" : "regular",
  ];
  signDriver(app, args);
  const previewOnly = process.argv[4] === "--grok-preview";
  if (!process.argv[4] || previewOnly)
    execFileSync(probe, [...args.slice(0, -1), "grok-preview"], {
      stdio: "inherit",
      timeout: 30000,
      killSignal: "SIGKILL",
    });
  const connectionsOnly = process.argv[4] === "--connections";
  if (!process.argv[4] || connectionsOnly)
    execFileSync(probe, [...args.slice(0, -1), "connections"], {
      stdio: "inherit",
      timeout: 60000,
      killSignal: "SIGKILL",
    });
  const rememberedOnly = process.argv[4] === "--remembered";
  if (!process.argv[4] || rememberedOnly)
    execFileSync(probe, [...args.slice(0, -1), "remembered"], {
      stdio: "inherit",
      timeout: 150000,
      killSignal: "SIGKILL",
    });
  const focused =
    process.argv[4] === "--unassigned" ||
    previewOnly ||
    connectionsOnly ||
    rememberedOnly;
  if (!focused) {
    execFileSync(probe, args, {
      stdio: "inherit",
      timeout: deadline ? 720000 : 360000,
    });
    if (!deadline) await inventoryReader(example, relay, probe, args);
  }
  if (!deadline && !previewOnly && !connectionsOnly && !rememberedOnly)
    unassignedDriver(f, probe, args);
  console.log("Synthetic window captures", shots);
} finally {
  closeLesson?.();
  cleanup();
}
