import Foundation

enum CodexDesktopInstallation {
  static let team = "2DC432GLL2"
  static let app = URL(fileURLWithPath: "/Applications/ChatGPT.app", isDirectory: true)
  private static let installation = SignedInstallation(
    name: "ChatGPT", teamID: team, bundleID: "com.openai.codex",
    executable: "ChatGPT", version: "26.1218.51550", build: "48034",
    resources: [
      .executable("codex-cli/CodexCLI.app/Contents/MacOS/codex"),
      .executable("codex-cli/bin/codex"),
    ])

  static var buildLabel: String {
    "\(installation.name) \(installation.version) (\(installation.build))"
  }

  static func check() -> String {
    installation.check()
  }

  static func inspect(_ app: URL) -> String {
    installation.inspect(app)
  }

  static func snapshot(_ app: URL) throws -> some Equatable {
    try installation.snapshot(app)
  }

  static func matches(team: String?, identifier: String?, info: [String: Any]?, executable: String?)
    -> Bool
  {
    installation.matches(team: team, identifier: identifier, info: info, executable: executable)
  }
}
