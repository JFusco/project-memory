import { createHash } from "node:crypto";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import {
  constants,
  cpSync,
  mkdirSync,
  realpathSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { read } from "../../server/store/read.ts";
import { hasInbox } from "../../server/store/inbox.ts";
import { call, draft, wire } from "../unit/mcp/proposal-pipe.ts";

// The driver replaces client evidence and the registry location only in a
// newly signed disposable copy. No test mode or fake identity ships.
export async function proposalDriver(bundle, temp, { home, repo }) {
  const app = join(temp, "relay", "Project Memory.app");
  const directory = join(temp, "Approvals");
  const contents = join(app, "Contents");
  const command = join(contents, "MacOS/ProjectMemory");
  const cwd = repo.root;
  const options = { timeout: 60000, stdio: "pipe" };
  const release = realpathSync.native(bundle);
  const refusal = spawnSync(
    join(release, "Contents/MacOS/ProjectMemory"),
    ["--lesson-proposals"],
    { ...options, cwd, input: "" },
  );
  if (refusal.status !== 1 || refusal.stdout.length)
    throw Error("A direct caller was not refused");
  mkdirSync(directory, { mode: 0o700 });
  cpSync(release, app, {
    recursive: true,
    mode: constants.COPYFILE_FICLONE,
    errorOnExist: true,
    force: false,
  });
  const cli = join(contents, "Resources/engine/server/cli.ts");
  unlinkSync(command);
  unlinkSync(cli);
  writeFileSync(
    cli,
    'import { proposalExchange } from "./agents/proposal-command.ts";\n' +
      "process.umask(0o077); await proposalExchange(process.argv[2], " +
      JSON.stringify(directory) +
      ");\n",
    { flag: "wx" },
  );
  execFileSync(
    "xcrun",
    [
      "swiftc",
      "-parse-as-library",
      "-target",
      "arm64-apple-macosx15.0",
      "scripts/mac/DashboardBundle.swift",
      ...[
        "LessonPeer",
        "LessonLocation",
        "SignedInstallation",
        "Selection",
        "ProposalLaunch",
        "ProposalExchange",
        "ProposalEnrollment",
        "LessonChannel",
        "Reply",
        "Activity",
        "Lessons",
      ].map((n) => "scripts/mac/dashboard/Native/" + n + ".swift"),
      "tests/mac/ProposalRelayCheck.swift",
      "-o",
      command,
    ],
    { timeout: 360000 },
  );
  const info = join(contents, "Info.plist");
  for (const [key, value] of [
    ["DisposableCheckout", cwd],
    ["DisposableHome", home],
    [
      "ProjectMemoryBuildPathSHA256",
      createHash("sha256").update(realpathSync.native(app)).digest("hex"),
    ],
  ]) {
    execFileSync("/usr/bin/plutil", ["-replace", key, "-string", value, info]);
  }
  execFileSync("codesign", ["--force", "--sign", "-", app], options);
  execFileSync("codesign", ["--verify", "--strict", "--deep", app], options);
  const sources = ["codex", "claude"];
  execFileSync(command, ["enroll"], { ...options, cwd });

  async function submit(source, fields) {
    const child = spawn(command, [source], {
      ...options,
      cwd,
      killSignal: "SIGKILL",
      env: {
        PATH: "/invalid",
        NODE_OPTIONS: "--not-a-real-option",
        PROJECT_MEMORY_HOME: "/invalid",
      },
    });
    const exit = once(child, "close");
    child.stdin.on("error", () => {});
    let response = "";
    child.stdout.setEncoding("utf8").on("data", (chunk) => {
      response += chunk;
      if (response.includes("\n")) child.stdin.end();
    });
    child.stdin.write(wire(call(1, fields)));
    const [status] = await exit;
    if (
      status !== 0 ||
      response.split("\n").length !== 2 ||
      JSON.parse(response).result?.content?.[0]?.type !== "text"
    )
      throw Error("Synthetic stdio submission did not complete");
    return response;
  }
  const denied = await submit("claude-denied", draft);
  const unbound = await submit("grok", draft);
  if (
    denied !== unbound ||
    JSON.parse(denied).result?.content?.[0]?.text !==
      "Delivery is unconfirmed. Do not repeat this suggestion." ||
    read(home, repo.project, (s) => hasInbox(s.db))
  )
    throw Error("Synthetic refusal revealed a private outcome");
  return async (index, { version, ...fields }) => {
    if (version !== 1) throw Error("Unknown fixture");
    if ((await submit(sources[index], fields)) !== denied)
      throw Error("Synthetic submission returned a different receipt");
  };
}
