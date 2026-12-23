import Foundation

struct CodexDesktopFixture {
  private let metadata = [
    "CFBundleIdentifier": "com.openai.codex", "CFBundleExecutable": "ChatGPT",
    "CFBundleShortVersionString": "26.1218.51550", "CFBundleVersion": "48034",
  ]

  func testInstallations(in root: URL) throws {
    let files = FileManager.default
    let missing = root.appendingPathComponent("ChatGPT.app")
    guard CodexDesktopInstallation.inspect(missing) == "missing" else { throw Refusal.invalid }
    try files.createSymbolicLink(
      at: missing, withDestinationURL: root.appendingPathComponent("missing"))
    guard CodexDesktopInstallation.inspect(missing) == "unverified" else { throw Refusal.invalid }
    try checkMetadata()
    try checkSender()
    try checkExchange()

    let nested = "Resources/codex-cli/CodexCLI.app/Contents/MacOS"
    let bin = "Resources/codex-cli/bin"
    let fixture = try AdHocApp(
      in: root, name: "ChatGPT", metadata: metadata, directories: [nested, bin])
    let cli = fixture.contents.appendingPathComponent(nested + "/codex")
    let launcher = fixture.contents.appendingPathComponent(bin + "/codex")
    try files.copyItem(at: fixture.binary, to: cli)
    try files.copyItem(at: fixture.binary, to: launcher)
    try fixture.sign(executables: [cli, launcher])
    _ = try CodexDesktopInstallation.snapshot(fixture.app)
    guard CodexDesktopInstallation.inspect(fixture.app) == "unverified" else {
      print("Ad hoc ChatGPT fixture passed the Codex Desktop signature check")
      throw Refusal.invalid
    }
    print("Complete ad hoc Codex Desktop fixture refused")

    // Check each file independently of the signature, which can also fail after a change.
    func refuseMissingOrInvalidExecutable() throws {
      guard (try? CodexDesktopInstallation.snapshot(fixture.app)) == nil,
        CodexDesktopInstallation.inspect(fixture.app) == "unverified"
      else { throw Refusal.invalid }
    }
    let original = fixture.app.deletingLastPathComponent().appendingPathComponent("original")
    for executable in [fixture.binary, cli, launcher] {
      try files.moveItem(at: executable, to: original)
      try refuseMissingOrInvalidExecutable()
      try files.createSymbolicLink(at: executable, withDestinationURL: original)
      try refuseMissingOrInvalidExecutable()
      try files.removeItem(at: executable)
      try files.moveItem(at: original, to: executable)
      try files.setAttributes([.posixPermissions: 0o600], ofItemAtPath: executable.path)
      try refuseMissingOrInvalidExecutable()
      try files.setAttributes([.posixPermissions: 0o700], ofItemAtPath: executable.path)
      _ = try CodexDesktopInstallation.snapshot(fixture.app)
    }
    print("Codex Desktop requires the app and both bundled executables")
  }

  private func checkSender() throws {
    guard CodexDesktopInstallation.buildLabel == "ChatGPT 26.1218.51550 (48034)",
      ProposalLaunch.desktopMode(["app", "--desktop-drafts"]),
      !ProposalLaunch.desktopMode(["app", "--desktop-drafts", "--lesson-proposals"]),
      !ProposalLaunch.desktopMode(["app", "--desktop-drafts", "/checkout"]),
      !ProposalLaunch.desktopMode(["app", "--desktop-drafts-extra"]),
      !ProposalLaunch.desktopMode(["app", "--lesson-recall"]),
      ProposalLaunch.recallMode(["app", "--desktop-drafts"]) == nil,
      DesktopDraftClient.capture() == nil
    else { throw Refusal.invalid }

    func row(
      _ path: String, _ pid: pid_t, _ parent: pid_t, uid: uid_t = 501, real: uid_t = 501,
      group: UInt32 = 40, tty: UInt32? = nil, born: UInt64? = nil
    ) -> ProposalProcess {
      ProposalProcess(
        pid: pid, parent: parent, uid: uid, realUID: real, born: born ?? UInt64(pid),
        path: path, group: group, terminal: tty, foreground: 0)
    }
    let base = "/Applications/ChatGPT.app/Contents/"
    let cli = row(base + "Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex", 60, 50)
    let helper = row(
      base + "Frameworks/Codex Framework.framework/Versions/159.0.8154.113/"
        + "Helpers/Codex (Aperitif).app/Contents/MacOS/Codex (Aperitif)", 50, 40)
    let app = row(base + "MacOS/ChatGPT", 40, 1)
    func allows(_ chain: [ProposalProcess], parent: pid_t = 60) -> Bool {
      DesktopDraftClient.permits(chain, parent: parent, uid: 501)
    }
    guard allows([cli, helper, app]), !allows([cli, helper, app], parent: 99),
      !allows([cli, app]), !allows([cli, helper, app, app]),
      !allows([cli, row("/bin/zsh", 50, 40), app]),
      !allows([cli, row(helper.path, 50, 40, born: 61), app]),
      !allows([cli, helper, row(app.path, 40, 2)]),
      !allows([cli, helper, row(app.path, 40, 1, uid: 0)]),
      !allows([cli, helper, row(app.path + "-copy", 40, 1)])
    else { throw Refusal.invalid }
    for invalid in [
      row(cli.path, 60, 51), row(cli.path, 60, 50, real: 502),
      row(cli.path, 60, 50, tty: 77), row(cli.path, 60, 50, group: 60),
      row(base + "Resources/codex-cli/bin/codex", 60, 50),
    ] {
      guard !allows([invalid, helper, app]) else { throw Refusal.invalid }
    }
  }

  private func checkMetadata() throws {
    func matches(
      _ info: [String: String], team: String = "2DC432GLL2",
      identifier: String = "com.openai.codex",
      executable: String = "ChatGPT"
    ) -> Bool {
      CodexDesktopInstallation.matches(
        team: team, identifier: identifier, info: info, executable: executable)
    }
    guard matches(metadata), !matches(metadata, team: "other"),
      !matches(metadata, identifier: "other"), !matches(metadata, executable: "codex")
    else { throw Refusal.invalid }
    for (key, replacement) in [
      ("CFBundleIdentifier", "other"), ("CFBundleExecutable", "codex"),
      ("CFBundleShortVersionString", "26.1215.61830"), ("CFBundleVersion", "46709"),
    ] {
      var info = metadata
      info[key] = replacement
      guard !matches(info) else { throw Refusal.invalid }
      info.removeValue(forKey: key)
      guard !matches(info) else { throw Refusal.invalid }
    }
  }
}
