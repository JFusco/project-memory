import Foundation

struct CursorFixture {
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
    let fixture = try AdHocApp(
      in: root, name: "Cursor", metadata: metadata,
      directories: ["Resources/app/bin", "Resources/app/out"])
    let app = fixture.app
    let contents = fixture.contents
    let launcher = contents.appendingPathComponent("Resources/app/bin/cursor")
    try Data("#!/bin/sh\nexit 0\n".utf8).write(to: launcher)
    try files.setAttributes([.posixPermissions: 0o700], ofItemAtPath: launcher.path)
    let build = contents.appendingPathComponent("Resources/app/bin/grok-build")
    try files.copyItem(at: launcher, to: build)
    let cli = contents.appendingPathComponent("Resources/app/out/cli.js")
    try Data("process.exit(0);\n".utf8).write(to: cli)
    try fixture.sign(executables: [launcher, build], resources: [cli])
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
