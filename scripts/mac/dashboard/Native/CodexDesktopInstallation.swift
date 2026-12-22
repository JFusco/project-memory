import Foundation

enum CodexDesktopInstallation {
  private static let installation = SignedInstallation(
    name: "ChatGPT", teamID: "2DC432GLL2", bundleID: "com.openai.codex",
    executable: "ChatGPT", version: "26.1215.61830", build: "46709",
    resources: [
      .executable("codex-cli/CodexCLI.app/Contents/MacOS/codex"),
      .executable("codex-cli/bin/codex"),
    ])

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
