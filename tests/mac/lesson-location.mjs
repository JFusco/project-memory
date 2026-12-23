import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const digest = (path) =>
  createHash("sha256").update(path, "utf8").digest("hex");

// Compile the shipping policy with synthetic metadata. Only the disposable
// output goes through file inspection. Never open or change an installation.
export function verifyLessonLocation() {
  const temp = realpathSync.native(mkdtempSync(join(tmpdir(), "pm-location-")));
  try {
    const app = join(temp, "Location 🧭.app");
    const resources = [
      "Info.plist",
      "_CodeSignature/CodeResources",
      "MacOS/ProjectMemory",
      "Helpers/node",
      "Resources/engine/server/cli.ts",
      "Resources/engine/server/agents/lesson-peer.ts",
      "Resources/engine/server/agents/lesson-command.ts",
    ];
    for (const relative of resources) {
      const path = join(app, "Contents", relative);
      mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
      writeFileSync(path, "fixture", { mode: 0o700 });
    }
    const output = realpathSync.native(app);
    const installed = "/Applications/Project Memory.app";
    const probe = join(temp, "LocationCheck.swift");
    const executable = join(temp, "LocationCheck");
    writeFileSync(
      probe,
      `
import Darwin
import Foundation

@main enum LocationCheck {
  static func main() throws {
    let output = ${JSON.stringify(output)}
    let seal = "${digest(output)}"
    let installed = ${JSON.stringify(installed)}
    let installedSeal = "${digest(installed)}"
    let hash = String(repeating: "a", count: 40)
    func accepts(_ path: String, _ value: Receipt?, _ digest: String) -> Bool {
      LessonLocation.matches(path: path, sealed: digest, hash: hash, receipt: value)
    }
    let expected = Receipt(URL(fileURLWithPath: installed, isDirectory: true), hash)
    guard accepts(output, nil, seal),
      !accepts(output, nil, ""),
      !accepts(output + ".copy.app", expected, seal),
      !accepts(installed, nil, installedSeal),
      accepts(installed, expected, seal)
    else { exit(1) }
    let wrong: [String: Any] = [
      "owner": getuid() ^ 1, "identifier": "local.example",
      "destination": output, "cdhash": String(repeating: "b", count: 40),
    ]
    let data = try JSONEncoder().encode(expected)
    for (field, value) in wrong {
      guard var fields = try JSONSerialization.jsonObject(with: data) as? [String: Any]
      else { exit(2) }
      fields[field] = value
      let changed = try JSONSerialization.data(withJSONObject: fields)
      let receipt = try JSONDecoder().decode(Receipt.self, from: changed)
      guard !accepts(installed, receipt, seal) else { exit(3) }
    }

    let manager = FileManager.default
    for name in ${JSON.stringify(resources)} {
      let selected = try LessonLocation(output)
      guard selected.accepts(sealed: seal, hash: hash) else { exit(4) }
      let file = output + "/Contents/" + name
      let original = file + ".original"
      try manager.moveItem(atPath: file, toPath: original)
      try manager.copyItem(atPath: original, toPath: file)
      guard !selected.accepts(sealed: seal, hash: hash) else { exit(5) }
      try manager.removeItem(atPath: file)
      try manager.createSymbolicLink(atPath: file, withDestinationPath: original)
      guard (try? LessonLocation(output)) == nil else { exit(6) }
      try manager.removeItem(atPath: file)
      try manager.linkItem(atPath: original, toPath: file)
      guard (try? LessonLocation(output)) == nil else { exit(7) }
      try manager.removeItem(atPath: file)
      try manager.moveItem(atPath: original, toPath: file)
    }
  }
}
`,
    );
    const mac = fileURLToPath(new URL("../../scripts/mac/", import.meta.url));
    const options = { cwd: temp, stdio: "ignore", timeout: 60000 };
    execFileSync(
      "/usr/bin/xcrun",
      [
        "swiftc",
        "-parse-as-library",
        "-target",
        "arm64-apple-macosx15.0",
        join(mac, "DashboardBundle.swift"),
        join(mac, "dashboard/Native/SignedInstallation.swift"),
        join(mac, "dashboard/Native/LessonLocation.swift"),
        probe,
        "-o",
        executable,
      ],
      options,
    );
    execFileSync(executable, [], options);
  } catch {
    throw Error("Synthetic lesson location check failed");
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
