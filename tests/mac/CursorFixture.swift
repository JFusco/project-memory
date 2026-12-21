import Foundation
import Synchronization

// Hold a reply until the test navigates away. No installed editor is inspected.
final class CursorFixture: Sendable {
  private let selection = Mutex(
    (state: "verified", gate: Optional<DispatchSemaphore>.none, calls: 0))
  var calls: Int { selection.withLock { $0.calls } }

  func prepare(_ state: String, hold: Bool = false) {
    selection.withLock {
      $0.state = state
      $0.gate = hold ? DispatchSemaphore(value: 0) : nil
    }
  }

  func release() { _ = selection.withLock { $0.gate?.signal() } }

  func check() -> String {
    let (state, gate) = selection.withLock {
      $0.calls += 1
      return ($0.state, $0.gate)
    }
    if let gate, gate.wait(timeout: .now() + 20) == .timedOut { return "unverified" }
    return state
  }

  func testInstallations(in root: URL) throws {
    let app = root.appendingPathComponent("Cursor.app")
    let files = FileManager.default
    guard CursorInstallation.inspect(app) == "missing" else { throw Refusal.invalid }
    guard CursorInstallation.inspect(app, surface: .grokBuild) == "missing" else {
      throw Refusal.invalid
    }
    try files.createDirectory(at: app, withIntermediateDirectories: false)
    guard CursorInstallation.inspect(app) == "unverified" else { throw Refusal.invalid }
    let alias = root.appendingPathComponent("Alias")
    try files.createDirectory(at: alias, withIntermediateDirectories: false)
    let link = alias.appendingPathComponent("Cursor.app")
    try files.createSymbolicLink(
      at: link, withDestinationURL: root.appendingPathComponent("missing"))
    guard CursorInstallation.inspect(link) == "unverified" else { throw Refusal.invalid }

    let id = "com.todesktop.230313mzl4w4u92"
    let expected = [
      "CFBundleIdentifier": id, "CFBundleExecutable": "Cursor",
      "CFBundleShortVersionString": "3.35.11", "CFBundleVersion": "3.35.11",
    ]
    func matches(
      _ info: [String: String], team: String = "VDXQ22DGB9",
      identifier: String = "com.todesktop.230313mzl4w4u92",
      executable: String = "Cursor"
    ) -> Bool {
      CursorInstallation.matches(
        team: team, identifier: identifier, info: info, executable: executable)
    }
    guard matches(expected), !matches(expected, team: "other"),
      !matches(expected, identifier: "other"), !matches(expected, executable: "Other")
    else { throw Refusal.invalid }
    for (key, replacement) in [
      ("CFBundleIdentifier", "other"), ("CFBundleExecutable", "Other"),
      ("CFBundleShortVersionString", "3.35.12"), ("CFBundleVersion", "3.35.10"),
    ] {
      var info = expected
      info[key] = replacement
      guard !matches(info) else { throw Refusal.invalid }
      info.removeValue(forKey: key)
      guard !matches(info) else { throw Refusal.invalid }
    }
    try rejectAdHocEditor(in: root, metadata: expected)
    print("Missing, incomplete and mismatched Cursor installations refused")
  }

  // A complete bundle with matching metadata and a valid ad hoc signature
  // must still fail the editor's signing requirement.
  private func rejectAdHocEditor(in root: URL, metadata: [String: String]) throws {
    let files = FileManager.default
    let scratch = root.appendingPathComponent("AdHoc")
    try files.createDirectory(at: scratch, withIntermediateDirectories: false)
    let app = scratch.appendingPathComponent("Cursor.app")
    let contents = app.appendingPathComponent("Contents")
    for directory in ["MacOS", "Resources/app/bin", "Resources/app/out"] {
      try files.createDirectory(
        at: contents.appendingPathComponent(directory), withIntermediateDirectories: true)
    }

    func run(_ executable: String, _ arguments: [String]) throws {
      let process = Process()
      process.currentDirectoryURL = scratch
      process.executableURL = URL(fileURLWithPath: executable)
      process.arguments = arguments
      process.environment = ["PATH": "/usr/bin:/bin", "HOME": scratch.path, "TMPDIR": scratch.path]
      try process.run()
      process.waitUntilExit()
      guard process.terminationStatus == 0 else { throw Refusal.invalid }
    }

    var plist = metadata
    plist["CFBundlePackageType"] = "APPL"
    plist["CFBundleName"] = "Cursor"
    try PropertyListSerialization.data(fromPropertyList: plist, format: .xml, options: 0)
      .write(to: contents.appendingPathComponent("Info.plist"))
    let binary = contents.appendingPathComponent("MacOS/Cursor")
    try Data("int main(void) { return 0; }\n".utf8).write(
      to: scratch.appendingPathComponent("main.c"))
    try run("/usr/bin/clang", ["main.c", "-o", binary.path])
    let launcher = contents.appendingPathComponent("Resources/app/bin/cursor")
    try Data("#!/bin/sh\nexit 0\n".utf8).write(to: launcher)
    try files.setAttributes([.posixPermissions: 0o700], ofItemAtPath: launcher.path)
    let build = contents.appendingPathComponent("Resources/app/bin/grok-build")
    try files.copyItem(at: launcher, to: build)
    let cli = contents.appendingPathComponent("Resources/app/out/cli.js")
    try Data("process.exit(0);\n".utf8).write(to: cli)
    try run("/usr/bin/codesign", ["--force", "--sign", "-", "--timestamp=none", app.path])
    try run("/usr/bin/codesign", ["--verify", "--strict", app.path])
    let seal = contents.appendingPathComponent("_CodeSignature/CodeResources")
    for url in [contents.appendingPathComponent("Info.plist"), binary, launcher, build, cli, seal] {
      let info = try url.resourceValues(forKeys: [.isRegularFileKey, .fileSizeKey])
      guard info.isRegularFile == true, (info.fileSize ?? 0) > 0 else { throw Refusal.invalid }
    }
    guard [binary, launcher, build].allSatisfy({ files.isExecutableFile(atPath: $0.path) })
    else { throw Refusal.invalid }
    _ = try CursorInstallation.snapshot(app, surface: .editor)
    _ = try CursorInstallation.snapshot(app, surface: .grokBuild)
    guard CursorInstallation.inspect(app) == "unverified" else {
      print("Ad hoc Cursor fixture passed the editor signature check")
      throw Refusal.invalid
    }
    print("Complete ad hoc Cursor fixture refused")
    guard CursorInstallation.inspect(app, surface: .grokBuild) == "unverified" else {
      print("Ad hoc Grok Build fixture passed the bundle signature check")
      throw Refusal.invalid
    }
    print("Complete ad hoc Grok Build fixture refused")

    // A launcher for one surface must never satisfy the other. Check the file
    // requirements separately because any post-signing change can break the seal.
    func refuseBuildLauncher() throws {
      _ = try CursorInstallation.snapshot(app, surface: .editor)
      guard (try? CursorInstallation.snapshot(app, surface: .grokBuild)) == nil,
        CursorInstallation.inspect(app, surface: .grokBuild) == "unverified"
      else { throw Refusal.invalid }
    }
    try files.removeItem(at: build)
    try refuseBuildLauncher()
    try files.createSymbolicLink(at: build, withDestinationURL: launcher)
    try refuseBuildLauncher()
    try files.removeItem(at: build)
    try files.copyItem(at: launcher, to: build)
    try files.setAttributes([.posixPermissions: 0o600], ofItemAtPath: build.path)
    try refuseBuildLauncher()
    try files.setAttributes([.posixPermissions: 0o700], ofItemAtPath: build.path)
    try files.removeItem(at: launcher)
    _ = try CursorInstallation.snapshot(app, surface: .grokBuild)
    guard (try? CursorInstallation.snapshot(app, surface: .editor)) == nil else {
      throw Refusal.invalid
    }
    print("Cursor and Grok Build require their own launchers")
  }
}
