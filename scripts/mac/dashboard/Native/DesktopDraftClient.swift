import Darwin
import Foundation

// This chain authenticates the shared Desktop sender only. Neither its cwd nor
// its foreground status can tell us the project or whether a person is typing.
enum DesktopDraftClient {
  private static let agent = "codex-desktop"
  private static let contents = CodexDesktopInstallation.app.path + "/Contents/"
  private static let launcher = contents + "Resources/codex-cli/bin/codex"
  private static let images = [
    ProposalImage(
      path: contents + "Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex",
      identifier: "codex", team: CodexDesktopInstallation.team),
    ProposalImage(
      path: contents + "Frameworks/Codex Framework.framework/Versions/159.0.8154.113/"
        + "Helpers/Codex (Aperitif).app/Contents/MacOS/Codex (Aperitif)",
      identifier: "com.openai.codex.helper", team: CodexDesktopInstallation.team),
    ProposalImage(
      path: contents + "MacOS/ChatGPT",
      identifier: "com.openai.codex", team: CodexDesktopInstallation.team),
  ]

  private struct Installation {
    let build: String
    let seals: [ProposalSeal]
    let unchanged: () -> Bool
  }

  // Validate the complete bundle and each executable offline before issuing
  // any identity. The script in bin/ is a sealed resource, never a caller.
  private static func installation() -> Installation? {
    let app = CodexDesktopInstallation.app
    let stamps = images.compactMap { $0.stamp() }
    guard stamps.count == images.count,
      let before = try? CodexDesktopInstallation.snapshot(app),
      let script = ProposalImage.executableStamp(launcher, allowOwner: true),
      CodexDesktopInstallation.check() == "verified"
    else { return nil }
    let seals = images.compactMap { $0.signed() }
    func unchanged() -> Bool {
      guard let after = try? CodexDesktopInstallation.snapshot(app), before == after,
        ProposalImage.executableStamp(launcher, allowOwner: true) == script
      else { return false }
      return seals.allSatisfy { $0.image.stamp() == $0.stamp }
    }
    guard seals.map(\.stamp) == stamps, unchanged() else { return nil }
    let build = ProposalSeal.build(agent, seals, resources: [launcher] + script)
    return Installation(build: build, seals: seals, unchanged: unchanged)
  }

  static func installedBuild() -> String? { installation()?.build }

  static func permits(_ chain: [ProposalProcess], parent: pid_t, uid: uid_t) -> Bool {
    guard uid != 0, chain.count == images.count, chain.first?.pid == parent,
      let app = chain.last, app.parent == 1, let group = UInt32(exactly: app.pid),
      Set(chain.map(\.pid)).count == chain.count
    else { return false }
    for (row, image) in zip(chain, images) {
      guard row.pid > 1, row.born > 0, row.uid == uid, row.realUID == uid,
        row.terminal == nil, row.group == group, row.path.utf8.elementsEqual(image.path.utf8)
      else { return false }
    }
    return zip(chain, chain.dropFirst()).allSatisfy {
      $0.parent == $1.pid && $0.born >= $1.born
    }
  }

  static func capture() -> ProposalExchange? {
    let parent = getppid()
    var pid = parent
    var chain = [ProposalProcess]()
    for image in images {
      guard let row = ProposalProcess.read(pid), row.path.utf8.elementsEqual(image.path.utf8)
      else { return nil }
      chain.append(row)
      pid = row.parent
    }
    guard permits(chain, parent: parent, uid: getuid()), let install = installation()
    else { return nil }

    func stillRunning() -> Bool {
      getppid() == parent && install.unchanged() && chain.allSatisfy { $0.current() }
        && getppid() == parent
    }
    func current() -> Bool {
      stillRunning() && zip(install.seals, chain).allSatisfy { $0.running($1) }
        && stillRunning()
    }
    guard current() else { return nil }
    return ProposalExchange(
      agent: agent, build: install.build, mode: .desktop,
      stillRunning: stillRunning, current: current)
  }
}
